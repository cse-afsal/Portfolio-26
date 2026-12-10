import { useEffect, useRef } from 'react'
import useOSStore, { WALLPAPERS } from '../store/useOSStore'

function CanvasWallpaper({ mode, compact = false }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId = 0
    let lastFrameTime = 0
    const FRAME_INTERVAL = 1000 / 30 // Cap Canvas wallpapers to 30fps
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth)
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight)

    const updateSize = () => {
      if (!canvas || !canvas.parentElement) return
      width = canvas.width = canvas.parentElement.clientWidth || 300
      height = canvas.height = canvas.parentElement.clientHeight || 200
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateSize())
        : null
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement)
    }

    // 1. Particle Field setup
    const particleCount = compact ? 32 : 115
    const connectDist = compact ? 48 : 110
    const particles = Array.from({ length: particleCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * (compact ? 0.25 : 0.35),
      vy: (Math.random() - 0.5) * (compact ? 0.25 : 0.35),
      radius: Math.random() * (compact ? 1.1 : 1.5) + 0.5,
      isWhite: idx % 3 === 0,
      alpha: Math.random() * 0.45 + 0.25,
    }))

    // 2. Matrix Rain setup
    const fontSize = compact ? 8 : 13
    const chars = '01AFSALMLPYTORCH∆∑πλ0101'
    let columns = Math.max(1, Math.floor(width / fontSize))
    let drops = Array.from({ length: columns }, () => Math.random() * -25)
    let lastMatrixTick = 0

    // 3. Deep Space starfield setup
    const starCount = compact ? 55 : 175
    const stars = Array.from({ length: starCount }, () => {
      const layer = Math.random() // 0..1 parallax depth
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.4 + layer * (compact ? 0.9 : 1.4),
        speed: 0.04 + layer * 0.14,
        alpha: 0.25 + layer * 0.65,
      }
    })

    const render = (timestamp) => {
      if (timestamp - lastFrameTime < FRAME_INTERVAL) {
        animationFrameId = requestAnimationFrame(render)
        return
      }
      lastFrameTime = timestamp

      if (mode === 'particle_field') {
        ctx.fillStyle = '#09090d'
        ctx.fillRect(0, 0, width, height)

        const grad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.35,
          0,
          width * 0.5,
          height * 0.35,
          Math.max(width, height) * 0.75
        )
        grad.addColorStop(0, '#131828')
        grad.addColorStop(0.65, '#0b0d14')
        grad.addColorStop(1, '#07070a')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, width, height)

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i]
          p.x += p.vx
          p.y += p.vy

          if (p.x < 0) p.x = width
          if (p.x > width) p.x = 0
          if (p.y < 0) p.y = height
          if (p.y > height) p.y = 0

          ctx.beginPath()
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
          ctx.fillStyle = p.isWhite
            ? `rgba(232, 232, 240, ${p.alpha})`
            : `rgba(79, 158, 255, ${p.alpha})`
          ctx.fill()

          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j]
            const dx = p.x - p2.x
            const dy = p.y - p2.y
            const distSq = dx * dx + dy * dy
            if (distSq < connectDist * connectDist) {
              const dist = Math.sqrt(distSq)
              ctx.beginPath()
              ctx.moveTo(p.x, p.y)
              ctx.lineTo(p2.x, p2.y)
              ctx.strokeStyle = `rgba(79, 158, 255, ${0.14 * (1 - dist / connectDist)})`
              ctx.lineWidth = compact ? 0.45 : 0.65
              ctx.stroke()
            }
          }
        }
      } else if (mode === 'matrix_rain') {
        if (timestamp - lastMatrixTick > (compact ? 70 : 58)) {
          lastMatrixTick = timestamp
          const neededCols = Math.max(1, Math.floor(width / fontSize))
          if (neededCols !== columns) {
            columns = neededCols
            drops = Array.from({ length: columns }, () => Math.random() * -20)
          }

          ctx.fillStyle = 'rgba(7, 9, 14, 0.14)'
          ctx.fillRect(0, 0, width, height)

          ctx.font = `${fontSize}px "JetBrains Mono", monospace`
          for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)]
            const x = i * fontSize
            const y = drops[i] * fontSize

            ctx.fillStyle = Math.random() > 0.85 ? 'rgba(186, 230, 253, 0.9)' : 'rgba(79, 158, 255, 0.65)'
            ctx.fillText(text, x, y)

            if (y > height && Math.random() > 0.975) {
              drops[i] = 0
            }
            drops[i] += 0.65
          }
        }
      } else if (mode === 'deep_space') {
        ctx.clearRect(0, 0, width, height)
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i]
          s.y += s.speed * 0.4
          s.x += s.speed * 0.25
          if (s.y > height) s.y = 0
          if (s.x > width) s.x = 0

          ctx.beginPath()
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`
          ctx.fill()
        }
      }

      animationFrameId = requestAnimationFrame(render)
    }

    if (mode === 'matrix_rain') {
      ctx.fillStyle = '#07090e'
      ctx.fillRect(0, 0, width, height)
    }

    animationFrameId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animationFrameId)
      if (resizeObserver) resizeObserver.disconnect()
    }
  }, [mode, compact])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
}

export function WallpaperRenderer({ wallpaperId, compact = false }) {
  if (wallpaperId === 'particle_field' || wallpaperId === 'matrix_rain') {
    return (
      <div className="absolute inset-0 overflow-hidden bg-[#07080c]">
        <CanvasWallpaper mode={wallpaperId} compact={compact} />
      </div>
    )
  }

  if (wallpaperId === 'aurora') {
    return (
      <div className="absolute inset-0 overflow-hidden bg-[#06070c]">
        <div
          className="wallpaper-aurora-1 absolute -top-1/4 -left-1/4 w-[75%] h-[75%] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(37, 99, 235, 0.36) 0%, transparent 70%)',
            filter: compact ? 'blur(18px)' : 'blur(90px)',
          }}
        />
        <div
          className="wallpaper-aurora-2 absolute -bottom-1/4 -right-1/4 w-[75%] h-[75%] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(20, 184, 166, 0.28) 0%, transparent 70%)',
            filter: compact ? 'blur(18px)' : 'blur(90px)',
          }}
        />
        <div
          className="wallpaper-aurora-3 absolute top-1/4 left-1/4 w-[65%] h-[65%] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.30) 0%, transparent 70%)',
            filter: compact ? 'blur(18px)' : 'blur(85px)',
          }}
        />
      </div>
    )
  }

  if (wallpaperId === 'deep_space') {
    return (
      <div className="absolute inset-0 overflow-hidden bg-[#05060b]">
        {/* Background depth orbs */}
        <div
          className="absolute -top-1/5 -left-1/6 w-[60%] h-[60%] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(30, 64, 175, 0.35) 0%, transparent 70%)',
            filter: compact ? 'blur(16px)' : 'blur(95px)',
          }}
        />
        <div
          className="absolute -bottom-1/4 -right-1/6 w-[65%] h-[65%] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(109, 40, 217, 0.28) 0%, transparent 70%)',
            filter: compact ? 'blur(16px)' : 'blur(100px)',
          }}
        />
        <div
          className="absolute top-1/3 right-1/4 w-[40%] h-[40%] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.18) 0%, transparent 70%)',
            filter: compact ? 'blur(14px)' : 'blur(80px)',
          }}
        />
        <CanvasWallpaper mode="deep_space" compact={compact} />
      </div>
    )
  }

  if (wallpaperId === 'geometric_pulse') {
    const svgGrid = encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="48" viewBox="0 0 56 48"><path d="M28 0L56 16V32L28 48L0 32V16L28 0Z" fill="none" stroke="rgba(79,158,255,0.28)" stroke-width="1"/></svg>`
    )
    return (
      <div className="absolute inset-0 overflow-hidden bg-[#08090e]">
        <div
          className="wallpaper-geo-pulse absolute inset-[-10%]"
          style={{
            backgroundImage: `url("data:image/svg+xml,${svgGrid}")`,
            backgroundSize: compact ? '22px 19px' : '56px 48px',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 25%, rgba(6, 7, 11, 0.82) 100%)',
          }}
        />
      </div>
    )
  }

  if (wallpaperId === 'liquid_dark') {
    return <div className="wallpaper-liquid-dark absolute inset-0 overflow-hidden" />
  }

  if (wallpaperId === 'morning_mist') {
    return (
      <div className="absolute inset-0 overflow-hidden bg-[#f2f4fa]">
        <div
          className="wallpaper-mist-1 absolute -top-1/4 -left-1/4 w-[75%] h-[75%] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(147, 197, 253, 0.55) 0%, transparent 70%)',
            filter: compact ? 'blur(18px)' : 'blur(90px)',
          }}
        />
        <div
          className="wallpaper-mist-2 absolute -bottom-1/4 -right-1/4 w-[75%] h-[75%] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(196, 181, 253, 0.45) 0%, transparent 70%)',
            filter: compact ? 'blur(18px)' : 'blur(90px)',
          }}
        />
        <div
          className="absolute top-1/4 left-1/3 w-[55%] h-[55%] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255, 251, 235, 0.85) 0%, transparent 70%)',
            filter: compact ? 'blur(16px)' : 'blur(75px)',
          }}
        />
      </div>
    )
  }

  // Fallback & 'paper_grid'
  return (
    <div
      className="absolute inset-0 overflow-hidden bg-[#f6f7fb]"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(37, 99, 235, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 99, 235, 0.06) 1px, transparent 1px), radial-gradient(rgba(15, 23, 42, 0.16) 1px, transparent 1px)',
        backgroundSize: compact ? '14px 14px, 14px 14px, 14px 14px' : '32px 32px, 32px 32px, 32px 32px',
      }}
    />
  )
}

export default function WallpaperEngine() {
  const wallpaperIndex = useOSStore((s) => s.wallpaperIndex)
  const activeWallpaper = WALLPAPERS[wallpaperIndex] || WALLPAPERS[0]

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden">
      <WallpaperRenderer wallpaperId={activeWallpaper.id} compact={false} />
    </div>
  )
}
