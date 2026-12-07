import { useEffect, useRef } from 'react'

export default function HeartCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    const count = window.innerWidth < 768 ? 28 : 48
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2.5 + 0.5,
      speed: Math.random() * 0.75 + 0.2,
      opacity: Math.random() * 0.5 + 0.1,
      isHeart: Math.random() > 0.7,
      twinkleSpeed: Math.random() * 0.02 + 0.01,
      twinklePhase: Math.random() * Math.PI * 2,
    }))

    let rafId = null
    let lastTs = 0

    function animate(ts) {
      if (document.hidden) {
        lastTs = 0
        rafId = requestAnimationFrame(animate)
        return
      }
      const dt = lastTs ? Math.min(ts - lastTs, 50) : 16.667
      lastTs = ts
      const norm = dt / 16.667

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.y -= p.speed * norm
        p.x += Math.sin(p.y * 0.008) * 0.3 * norm
        if (p.y < -10) {
          p.y = canvas.height + 10
          p.x = Math.random() * canvas.width
        }
        p.twinklePhase += p.twinkleSpeed * norm
        const alpha = p.opacity * (0.5 + 0.5 * Math.sin(p.twinklePhase))
        ctx.fillStyle = p.isHeart
          ? `rgba(255,77,133,${alpha})`
          : `rgba(255,255,255,${alpha * 0.7})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      rafId = requestAnimationFrame(animate)
    }
    rafId = requestAnimationFrame(animate)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas id="heartCanvas" ref={canvasRef}></canvas>
}
