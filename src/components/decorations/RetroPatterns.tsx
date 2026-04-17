interface RetroPatternProps {
  children: React.ReactNode
}

export default function RetroPatterns({ children }: RetroPatternProps) {
  return (
    <div className="relative">
      {/* Floating circle - top right (offset below header to avoid overlapping nav buttons) */}
      <div
        className="pointer-events-none absolute z-0 rounded-full animate-float"
        style={{
          width: 60,
          height: 60,
          backgroundColor: '#FF71CE',
          opacity: 0.15,
          top: 72,
          right: -8,
        }}
      />

      {/* Floating circle - bottom left */}
      <div
        className="pointer-events-none absolute z-0 rounded-full"
        style={{
          width: 40,
          height: 40,
          backgroundColor: '#86CCCA',
          opacity: 0.12,
          bottom: 120,
          left: 12,
          animation: 'float 3s ease-in-out 1s infinite',
        }}
      />

      {/* Zigzag SVG line */}
      <svg
        className="pointer-events-none absolute z-0"
        style={{ top: '30%', left: 0, right: 0, opacity: 0.08 }}
        width="100%"
        height="24"
        viewBox="0 0 400 24"
        preserveAspectRatio="none"
      >
        <polyline
          points="0,12 20,2 40,22 60,2 80,22 100,2 120,22 140,2 160,22 180,2 200,22 220,2 240,22 260,2 280,22 300,2 320,22 340,2 360,22 380,2 400,12"
          fill="none"
          stroke="#E85D04"
          strokeWidth="2.5"
        />
      </svg>

      {/* Dots pattern */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          opacity: 0.05,
          backgroundImage:
            'radial-gradient(circle, #2D1B00 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  )
}
