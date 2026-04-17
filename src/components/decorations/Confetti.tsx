import { useState, useEffect, useMemo } from 'react'

const COLORS = ['#E85D04', '#FF71CE', '#FFCE5C', '#86CCCA']

interface ConfettiPiece {
  id: number
  left: number
  size: number
  color: string
  isCircle: boolean
  delay: number
  duration: number
  rotateOffset: number
}

export default function Confetti() {
  const [visible, setVisible] = useState(true)

  const pieces = useMemo<ConfettiPiece[]>(() => {
    return Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 8 + Math.random() * 8,
      color: COLORS[i % COLORS.length],
      isCircle: Math.random() > 0.5,
      delay: Math.random() * 1.5,
      duration: 1.5 + Math.random() * 1.5,
      rotateOffset: Math.random() * 360,
    }))
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 3500)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="absolute top-0"
          style={{
            left: `${p.left}vw`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: p.isCircle ? '50%' : '2px',
            animation: `confetti-fall ${p.duration}s ease-out ${p.delay}s forwards`,
            transform: `rotate(${p.rotateOffset}deg)`,
            opacity: 0,
            animationFillMode: 'forwards',
          }}
        />
      ))}
    </div>
  )
}
