'use client';

import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

export default function RoomPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roomId = searchParams.get('id');
  const username = searchParams.get('username') || 'Anonymous';

  // UI State
  const [isMembersOpen, setIsMembersOpen] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(true);

  // Connection State
  const [connected, setConnected] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');

  // Media State
  const [isMicOn, setIsMicOn] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [localStream, setLocalStream] = useState(null);

  // Refs
  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);
  const localVideoRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // WebSocket connection
  useEffect(() => {
    if (!roomId) return;

    const ws = new WebSocket('ws://localhost:3001');
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to server');
      ws.send(JSON.stringify({ type: 'join', roomId, username }));
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === 'joined') {
        setConnected(true);
        setParticipants(msg.participants);
      }

      if (msg.type === 'participants') {
        setParticipants(msg.participants);
      }

      if (msg.type === 'chat') {
        setMessages((prev) => [...prev, { from: msg.from, text: msg.text }]);
      }

      if (msg.type === 'system') {
        setMessages((prev) => [...prev, { system: true, text: msg.text }]);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      console.log('Disconnected from server');
    };

    return () => {
      ws.close();
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [roomId, username]);

  // Send chat message
  const sendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !wsRef.current) return;

    wsRef.current.send(JSON.stringify({ type: 'chat', text: inputText }));
    setMessages((prev) => [...prev, { from: { username: 'You' }, text: inputText, self: true }]);
    setInputText('');
  };

  // Leave room
  const handleLeave = () => {
    if (wsRef.current) wsRef.current.close();
    if (localStream) localStream.getTracks().forEach(track => track.stop());
    router.push('/lobby');
  };

  // Toggle Camera
  const toggleCamera = async () => {
    try {
      if (isCameraOn) {
        // Turn off camera
        if (localStream) {
          localStream.getVideoTracks().forEach(track => track.stop());
          if (localVideoRef.current) localVideoRef.current.srcObject = null;
        }
        setIsCameraOn(false);
      } else {
        // Turn on camera
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: isMicOn });
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setIsCameraOn(true);
      }
    } catch (err) {
      console.error('Camera error:', err);
      alert('Could not access camera. Please check permissions.');
    }
  };

  // Toggle Mic
  const toggleMic = async () => {
    try {
      if (isMicOn) {
        if (localStream) {
          localStream.getAudioTracks().forEach(track => track.stop());
        }
        setIsMicOn(false);
      } else {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: isCameraOn });
        setLocalStream(stream);
        if (localVideoRef.current && isCameraOn) {
          localVideoRef.current.srcObject = stream;
        }
        setIsMicOn(true);
      }
    } catch (err) {
      console.error('Mic error:', err);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  // Toggle Screen Share
  const toggleScreenShare = async () => {
    try {
      if (isScreenSharing) {
        if (localStream) {
          localStream.getTracks().forEach(track => track.stop());
          if (localVideoRef.current) localVideoRef.current.srcObject = null;
        }
        setIsScreenSharing(false);
      } else {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setIsScreenSharing(true);
        // When user stops sharing via browser UI
        stream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
          if (localVideoRef.current) localVideoRef.current.srcObject = null;
        };
      }
    } catch (err) {
      console.error('Screen share error:', err);
    }
  };

  // No room ID
  if (!roomId) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[var(--muted)] mb-4">No room ID provided.</p>
          <a href="/lobby" className="text-[var(--primary)] hover:underline font-medium">
            Go to lobby
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[var(--background)] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-[var(--card)] border-b border-[var(--border)]">
        <div className="flex items-center gap-4">
          {/* Members Toggle */}
          <button
            onClick={() => setIsMembersOpen(!isMembersOpen)}
            className={`p-2 rounded-lg transition-colors ${isMembersOpen ? 'bg-[var(--primary)] text-white' : 'bg-[var(--background)] text-[var(--primary)]'}`}
          >
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 18v1h-24v-1h24zm0-6v1h-24v-1h24zm0-6v1h-24v-1h24z" />
            </svg>
          </button>

          {/* Logo */}
          <a href="/lobby" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-lg font-bold text-[var(--primary)]">Majubee</span>
          </a>

          {/* Room Info */}
          <div className="hidden sm:flex items-center gap-2 ml-4 px-3 py-1.5 bg-[var(--background)] rounded-lg">
            <span className="text-[var(--muted)] text-sm">Room:</span>
            <span className="text-[var(--primary)] font-mono font-bold">{roomId}</span>
            {connected && (
              <span className="flex items-center gap-1 ml-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Chat Toggle */}
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={`p-2 rounded-lg transition-colors ${isChatOpen ? 'bg-[var(--primary)] text-white' : 'bg-[var(--background)] text-[var(--primary)]'}`}
          >
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 20h-3v4l-5.333-4h-7.667v-4h2v2h6.333l2.667 2v-2h3v-8.001h-2v-2h4v12.001zm-15.667-6l-5.333 4v-4h-3v-14.001h18v14.001h-9.667zm-6.333-2h3v2l2.667-2h8.333v-10.001h-14v10.001z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex overflow-hidden">
        {/* Participants Panel */}
        {isMembersOpen && (
          <section className="w-56 bg-[var(--card)] border-r border-[var(--border)] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
              <span className="text-sm font-medium text-[var(--foreground)]">Participants</span>
              <span className="text-sm font-bold text-[var(--primary)]">{participants.length}</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {participants.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-2 rounded-lg bg-[var(--background)] hover:bg-[var(--background-secondary)] transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-sm font-medium">
                    {p.username.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm text-[var(--foreground)] truncate">{p.username}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Video / Stream Area */}
        <section className="flex-1 flex flex-col">
          {/* Video Grid */}
          <div className="flex-1 p-4 overflow-auto bg-[var(--background-secondary)]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
              {/* Local Video */}
              <div className="relative bg-[var(--card)] rounded-xl border border-[var(--border)] aspect-video flex items-center justify-center overflow-hidden">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className={`w-full h-full object-cover ${isCameraOn || isScreenSharing ? 'block' : 'hidden'}`}
                />
                {!isCameraOn && !isScreenSharing && (
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-3 rounded-full bg-[var(--primary)] flex items-center justify-center">
                      <span className="text-3xl font-bold text-white">{username.charAt(0).toUpperCase()}</span>
                    </div>
                    <p className="text-[var(--foreground)] font-medium">{username}</p>
                    <p className="text-[var(--muted)] text-sm">Camera off</p>
                  </div>
                )}
                <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 rounded text-xs text-white">
                  {username} (You)
                </div>
              </div>

              {/* Remote Participants */}
              {participants
                .filter((p) => p.username !== username)
                .map((p) => (
                  <div
                    key={p.id}
                    className="relative bg-[var(--card)] rounded-xl border border-[var(--border)] aspect-video flex items-center justify-center"
                  >
                    <div className="text-center">
                      <div className="w-20 h-20 mx-auto mb-3 rounded-full bg-[var(--primary)] flex items-center justify-center">
                        <span className="text-3xl font-bold text-white">{p.username.charAt(0).toUpperCase()}</span>
                      </div>
                      <p className="text-[var(--foreground)] font-medium">{p.username}</p>
                    </div>
                    <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 rounded text-xs text-white">
                      {p.username}
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 px-4 py-4 bg-[var(--card)] border-t border-[var(--border)]">
            {/* Mic */}
            <button
              onClick={toggleMic}
              className={`p-4 rounded-full transition-all ${isMicOn ? 'bg-[var(--primary)] text-white' : 'bg-red-500 text-white'}`}
              title={isMicOn ? 'Mute' : 'Unmute'}
            >
              {isMicOn ? (
                <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                </svg>
              ) : (
                <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z" />
                </svg>
              )}
            </button>

            {/* Camera */}
            <button
              onClick={toggleCamera}
              className={`p-4 rounded-full transition-all ${isCameraOn ? 'bg-[var(--primary)] text-white' : 'bg-red-500 text-white'}`}
              title={isCameraOn ? 'Turn off camera' : 'Turn on camera'}
            >
              {isCameraOn ? (
                <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                </svg>
              ) : (
                <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z" />
                </svg>
              )}
            </button>

            {/* Screen Share */}
            <button
              onClick={toggleScreenShare}
              className={`p-4 rounded-full transition-all ${isScreenSharing ? 'bg-green-500 text-white' : 'bg-[var(--background)] text-[var(--primary)] border-2 border-[var(--primary)]'}`}
              title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
            >
              <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 18c1.1 0 1.99-.9 1.99-2L22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4zM4 6h16v10H4V6z" />
              </svg>
            </button>

            {/* Leave */}
            <button
              onClick={handleLeave}
              className="p-4 rounded-full bg-red-500 hover:bg-red-600 text-white transition-all"
              title="Leave room"
            >
              <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                <path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
              </svg>
            </button>
          </div>
        </section>

        {/* Chat Panel */}
        {isChatOpen && (
          <section className="w-72 bg-[var(--card)] border-l border-[var(--border)] flex flex-col">
            <div className="px-4 py-3 border-b border-[var(--border)]">
              <span className="text-sm font-medium text-[var(--foreground)]">Messages</span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.length === 0 && (
                <p className="text-center text-[var(--muted)] text-sm py-4">No messages yet</p>
              )}
              {messages.map((msg, i) => (
                <div key={i} className={msg.system ? 'text-center' : ''}>
                  {msg.system ? (
                    <span className="text-xs text-[var(--muted)] italic">{msg.text}</span>
                  ) : (
                    <div className={msg.self ? 'text-right' : ''}>
                      <span className="text-xs text-[var(--primary)] font-medium">{msg.from.username}</span>
                      <p
                        className={`mt-1 px-3 py-2 rounded-xl inline-block max-w-[85%] text-sm ${
                          msg.self ? 'bg-[var(--primary)] text-white' : 'bg-[var(--background)] text-[var(--foreground)]'
                        }`}
                      >
                        {msg.text}
                      </p>
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-3 border-t border-[var(--border)]">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type a message…"
                  className="flex-1 px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-lg text-sm text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors"
                >
                  <svg width="18" height="18" fill="white" viewBox="0 0 24 24">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
