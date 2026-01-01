export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--background)] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-5 bg-[var(--card)] border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--primary)] flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="text-xl font-bold text-[var(--primary)] tracking-tight">Majubee</span>
        </div>
        <nav className="flex items-center gap-6">
          <a href="#features" className="text-[var(--muted)] hover:text-[var(--primary)] transition-colors hidden sm:block">
            Features
          </a>
          <a
            href="/lobby"
            className="px-5 py-2.5 bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg font-medium text-white transition-colors"
          >
            Get Started
          </a>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-[var(--primary)] opacity-10 blur-3xl rounded-full" />
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-[var(--accent)] opacity-10 blur-3xl rounded-full" />

        <div className="relative z-10 max-w-3xl">
          {/* Logo */}
          <div className="w-24 h-24 mx-auto mb-8 rounded-2xl bg-[var(--primary)] flex items-center justify-center shadow-xl shadow-[var(--primary)]/20">
            <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 text-[var(--foreground)]">
            Welcome to{' '}
            <span className="text-[var(--primary)]">Majubee</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl text-[var(--muted)] mb-10 max-w-xl mx-auto leading-relaxed">
            Connect with your team through video calls, screen sharing, and real-time messaging.
          </p>

          {/* CTA Button */}
          <a
            href="/lobby"
            className="inline-flex items-center gap-3 px-10 py-5 bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-2xl font-semibold text-xl text-white transition-all hover:scale-105 shadow-lg shadow-[var(--primary)]/30"
          >
            Enter Lobby
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm-1.568 18.005l-1.414-1.415 4.574-4.59-4.574-4.579 1.414-1.416 5.988 5.995-5.988 6.005z" />
            </svg>
          </a>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="px-6 py-20 bg-[var(--card)] border-t border-[var(--border)]">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-[var(--foreground)] mb-4">Everything you need</h2>
          <p className="text-[var(--muted)] text-center mb-12 max-w-xl mx-auto">
            Powerful features to keep your team connected.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                ),
                title: "HD Video Calls",
                description: "Crystal clear video with adaptive quality."
              },
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                ),
                title: "Screen Sharing",
                description: "Share your screen with one click."
              },
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                ),
                title: "Real-time Chat",
                description: "Message your team instantly."
              }
            ].map((feature, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-[var(--background)] border border-[var(--border)] hover:border-[var(--primary)] transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">{feature.title}</h3>
                <p className="text-[var(--muted)] text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-6 bg-[var(--card)] border-t border-[var(--border)] text-center">
        <p className="text-[var(--muted)] text-sm">© 2026 Majubee</p>
      </footer>
    </main>
  );
}
