import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { v4 as uuidv4 } from 'uuid';

// Configuration
const PORT = process.env.PORT || 3001;

// Room management: Map<roomId, Set<WebSocket>>
const rooms = new Map();

// Helper functions
function getPeers(roomId) {
  return rooms.get(roomId) || new Set();
}

function addPeer(roomId, ws) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }
  rooms.get(roomId).add(ws);
}

function removePeer(ws) {
  if (ws.roomId && rooms.has(ws.roomId)) {
    rooms.get(ws.roomId).delete(ws);
    // Clean up empty rooms
    if (rooms.get(ws.roomId).size === 0) {
      rooms.delete(ws.roomId);
      console.log(`🗑️  Room ${ws.roomId} deleted (empty)`);
    }
  }
}

function broadcast(roomId, message, excludeWs = null) {
  const peers = getPeers(roomId);
  const data = JSON.stringify(message);
  peers.forEach((peer) => {
    if (peer !== excludeWs && peer.readyState === peer.OPEN) {
      peer.send(data);
    }
  });
}

// Create HTTP server
const server = createServer((req, res) => {
  // Health check endpoint
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', rooms: rooms.size }));
    return;
  }

  // API info
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      name: 'StreamSync Signaling Server',
      version: '1.0.0',
      websocket: `ws://localhost:${PORT}`,
      endpoints: {
        health: '/health',
        rooms: '/rooms'
      }
    }));
    return;
  }

  // List active rooms
  if (req.url === '/rooms') {
    const roomList = Array.from(rooms.entries()).map(([id, peers]) => ({
      id,
      participants: peers.size
    }));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ rooms: roomList }));
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

// Create WebSocket server
const wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
  // Assign unique ID
  ws.id = uuidv4();
  ws.username = 'Anonymous';
  ws.roomId = null;

  console.log(`🔗 New connection: ${ws.id}`);

  // Send welcome message
  ws.send(JSON.stringify({
    type: 'welcome',
    id: ws.id,
    message: 'Connected to StreamSync server'
  }));

  ws.on('message', (rawData) => {
    let msg;
    try {
      msg = JSON.parse(rawData.toString());
    } catch (err) {
      console.error('Invalid JSON from', ws.id);
      return;
    }

    const { type } = msg;

    // JOIN ROOM
    if (type === 'join') {
      const { roomId, username } = msg;
      if (!roomId || typeof roomId !== 'string') {
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid roomId' }));
        return;
      }

      // Leave previous room if any
      if (ws.roomId) {
        removePeer(ws);
        broadcast(ws.roomId, { type: 'system', text: `${ws.username} left.` });
      }

      // Join new room
      ws.roomId = roomId.slice(0, 50); // Limit room ID length
      ws.username = (username || 'Anonymous').slice(0, 30); // Limit username length
      addPeer(ws.roomId, ws);

      console.log(`👤 ${ws.username} (${ws.id}) joined room: ${ws.roomId}`);

      // Notify room
      broadcast(ws.roomId, { type: 'system', text: `${ws.username} joined.` }, ws);

      // Send current participants
      const participants = [...getPeers(ws.roomId)].map((p) => ({
        id: p.id,
        username: p.username
      }));

      // Confirm join to the user
      ws.send(JSON.stringify({
        type: 'joined',
        roomId: ws.roomId,
        participants
      }));

      // Broadcast updated participant list
      broadcast(ws.roomId, { type: 'participants', participants });
      return;
    }

    // Ignore messages until joined
    if (!ws.roomId) {
      ws.send(JSON.stringify({ type: 'error', message: 'Must join a room first' }));
      return;
    }

    // CHAT MESSAGE
    if (type === 'chat') {
      let { text } = msg;
      if (typeof text === 'string') {
        text = text.slice(0, 2000).trim(); // Clamp/sanitize length
      }
      if (text) {
        console.log(`💬 [${ws.roomId}] ${ws.username}: ${text}`);
        broadcast(
          ws.roomId,
          { type: 'chat', from: { id: ws.id, username: ws.username }, text },
          ws // Exclude sender (sender already shows local echo)
        );
      }
      return;
    }

    // WEBRTC SIGNALING
    if (type === 'signal') {
      const { targetId, data } = msg;
      const target = [...getPeers(ws.roomId)].find((p) => p.id === targetId);
      if (target && target.readyState === target.OPEN) {
        target.send(JSON.stringify({
          type: 'signal',
          fromId: ws.id,
          fromUsername: ws.username,
          data
        }));
      }
      return;
    }

    // SCREEN SHARE STATUS
    if (type === 'screenshare') {
      const { active } = msg;
      console.log(`🖥️  [${ws.roomId}] ${ws.username} screen share: ${active ? 'started' : 'stopped'}`);
      broadcast(ws.roomId, {
        type: 'screenshare',
        userId: ws.id,
        username: ws.username,
        active
      });
      return;
    }

    // VIDEO/AUDIO TOGGLE
    if (type === 'media-state') {
      const { video, audio } = msg;
      broadcast(ws.roomId, {
        type: 'media-state',
        userId: ws.id,
        username: ws.username,
        video,
        audio
      }, ws);
      return;
    }
  });

  ws.on('close', () => {
    const roomId = ws.roomId;
    console.log(`🔌 WS closed ${ws.id} (${ws.username}) room=${roomId}`);
    removePeer(ws);
    if (roomId) {
      broadcast(roomId, { type: 'system', text: `${ws.username} left.` });
      const participants = [...getPeers(roomId)].map((p) => ({
        id: p.id,
        username: p.username
      }));
      broadcast(roomId, { type: 'participants', participants });
    }
  });

  ws.on('error', (err) => {
    console.error('WS error', ws.id, err?.message);
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`🚀 StreamSync server running on http://localhost:${PORT}`);
  console.log(`   → WebSocket endpoint: ws://localhost:${PORT}`);
  console.log(`   → Health check: http://localhost:${PORT}/health`);
});

