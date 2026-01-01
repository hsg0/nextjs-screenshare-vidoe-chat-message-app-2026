'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LobbyPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim() && room.trim()) {
      router.push(`/room?id=${encodeURIComponent(room.trim())}&username=${encodeURIComponent(name.trim())}`);
    }
  };

  const handleCreateRoom = () => {
    if (name.trim()) {
      const newRoomId = Math.random().toString(36).substring(2, 8).toUpperCase();
      router.push(`/room?id=${newRoomId}&username=${encodeURIComponent(name.trim())}`);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-[var(--card)] border-b border-[var(--border)]">
        <a href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="text-lg font-bold text-[var(--primary)]">Majubee</span>
        </a>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Card */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 bg-[var(--primary)] text-white text-center">
              <h1 className="text-xl font-bold">👋 Create or Join a Room</h1>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Name Field */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2 text-[var(--foreground)]">
                  Your Name
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  placeholder="Enter your display name…"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-[var(--background)] border border-[var(--border)] rounded-xl text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                />
              </div>

              {/* Room Field */}
              <div>
                <label htmlFor="room" className="block text-sm font-medium mb-2 text-[var(--foreground)]">
                  Room Name
                </label>
                <input
                  id="room"
                  type="text"
                  required
                  placeholder="Enter room name…"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="w-full px-4 py-3 bg-[var(--background)] border border-[var(--border)] rounded-xl text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!name.trim() || !room.trim()}
                className="w-full py-3.5 bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2"
              >
                Go to Room
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm-1.568 18.005l-1.414-1.415 4.574-4.59-4.574-4.579 1.414-1.416 5.988 5.995-5.988 6.005z" />
                </svg>
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-4 px-6">
              <div className="flex-1 h-px bg-[var(--border)]" />
              <span className="text-[var(--muted)] text-sm">or</span>
              <div className="flex-1 h-px bg-[var(--border)]" />
            </div>

            {/* Create Room Button */}
            <div className="p-6 pt-4">
              <button
                onClick={handleCreateRoom}
                disabled={!name.trim()}
                className="w-full py-3.5 bg-[var(--background)] hover:bg-[var(--background-secondary)] border-2 border-[var(--primary)] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold text-[var(--primary)] transition-all flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm6 13h-5v5h-2v-5h-5v-2h5v-5h2v5h5v2z" />
                </svg>
                Create New Room
              </button>
            </div>
          </div>

          {/* Back link */}
          <p className="text-center mt-6">
            <a href="/" className="text-[var(--primary)] hover:underline">
              ← Back to home
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
