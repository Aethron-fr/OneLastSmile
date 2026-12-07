import { useState, useEffect, useRef } from 'react'

const TOTAL_STEPS = 7
let _olsExiting = false  // module-level flag — avoids window pollution & HMR issues

export default function BirthdayFlow({ onEnter, setIsPlaying }) {
  const [screen, setScreen] = useState(1)      // 1-7, then 'final'
  const [exiting, setExiting] = useState(false)
  const [olsActive, setOlsActive] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const [dotsVisible, setDotsVisible] = useState(true)
  const canvasRef = useRef(null)
  const audioRef  = useRef(null)
  const musicStarted = useRef(false)

  /* ── particle canvas ── */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth; canvas.height = window.innerHeight
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight }
    window.addEventListener('resize', resize, { passive: true })

    const count = window.innerWidth < 768 ? 30 : 52
    const particles = Array.from({ length: count }, () => makePart(canvas))

    function makePart(c) {
      const colors = ['255,77,133', '162,57,202', '255,179,198', '255,255,255']
      return {
        x: Math.random() * c.width, y: Math.random() * c.height,
        size: Math.random() * 2.4 + 0.6, speed: Math.random() * 0.55 + 0.15,
        opacity: Math.random() * 0.45 + 0.05,
        color: colors[Math.floor(Math.random() * colors.length)],
        phase: Math.random() * Math.PI * 2, twinkle: Math.random() * 0.018 + 0.008,
      }
    }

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
        p.phase += p.twinkle * norm
        const alpha = p.opacity * (0.5 + 0.5 * Math.sin(p.phase))
        ctx.fillStyle = `rgba(${p.color},${alpha})`
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill()
        p.y -= p.speed * norm; p.x += Math.sin(p.y * 0.009) * 0.25 * norm
        if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width }
      }
      rafId = requestAnimationFrame(animate)
    }
    rafId = requestAnimationFrame(animate)
    return () => { if (rafId) cancelAnimationFrame(rafId); window.removeEventListener('resize', resize) }
  }, [])

  /* ── music helpers ── */
  const tryStartMusic = () => {
    if (musicStarted.current) return
    const audio = audioRef.current
    if (!audio) return
    audio.play().then(() => {
      musicStarted.current = true; setIsPlaying(true)
      setShowPrompt(false)
    }).catch(() => setShowPrompt(true))
  }

  /* ── navigation ── */
  const goNext = (from) => {
    const next = from + 1
    setExiting(true)
    setTimeout(() => {
      setExiting(false)
      if (next > TOTAL_STEPS) {
        setScreen('final')
        setDotsVisible(false)
        setTimeout(() => setOlsActive(true), 900)
        // Lower volume
        const audio = audioRef.current
        if (audio) {
          const iv = setInterval(() => {
            if (audio.volume > 0.38) audio.volume = Math.max(0.38, audio.volume - 0.025)
            else clearInterval(iv)
          }, 80)
        }
      } else {
        setScreen(next)
      }
    }, 880)
  }

  const bdStart = () => { tryStartMusic(); goNext(1) }

  /* ── cinematic exit ── */
  const bdEnter = () => {
    if (_olsExiting) return
    _olsExiting = true

    // fade audio out
    const audio = audioRef.current
    if (audio) {
      const fadeOut = setInterval(() => {
        if (audio.volume > 0.03) audio.volume = Math.max(0, audio.volume - 0.018)
        else { audio.volume = 0; audio.pause(); clearInterval(fadeOut) }
      }, 60)
    }
    setIsPlaying(false)

    // show blackout then reveal main
    const blackout = document.getElementById('olsBlackout')
    if (blackout) {
      blackout.style.transition = 'opacity 1.8s cubic-bezier(0.4,0,0.2,1)'
      blackout.classList.add('active')
    }
    setTimeout(() => {
      if (blackout) blackout.classList.add('glow-pulse')
    }, 1900)
    setTimeout(() => {
      try {
        sessionStorage.setItem('allowAccess', 'true')
      } catch {
        // ignore
      }
      onEnter()
      _olsExiting = false
      setTimeout(() => {
        if (blackout) {
          blackout.style.transition = 'opacity 1.6s ease'
          blackout.classList.remove('active', 'glow-pulse')
        }
      }, 600)
    }, 3600)
  }

  const screens = [1,2,3,4,5,6,7]

  const screenData = {
    1: { icon:'fas fa-gift',               ornament:'3 JANUARY',       heading:"Hey\u2026 today is your day.",              text:"I didn\u2019t want to just text you like everyone else.\nSo I built something.", btnLabel:'Start \u2192' },
    2: { icon:'fas fa-cake-candles',       ornament:'Happy Birthday',  heading:'Happy Birthday, Anushka.',             text:"Another year older.\nAnother version of you\nthe world gets to be lucky enough to know.", btnLabel:'Next' },
    3: { icon:'fas fa-heart',              ornament:'Honestly',        heading:'You matter more than you probably know.', text:"Not just to me.\nBut genuinely, truly\u2014\nyou are someone worth celebrating.", btnLabel:'Continue' },
    4: { icon:'fas fa-sun',                ornament:'Today',           heading:"Today isn\u2019t about anything complicated.", text:"No weight. No noise.\n\nJust you, exactly as you are.", btnLabel:'Next' },
    5: { icon:'fas fa-gift',               ornament:'A Gift',          heading:'I made something for you.', text:"No strings attached.\nNo expectations.\n\nJust something real, from me.", btnLabel:'Open It' },
    6: { icon:'fas fa-star',               ornament:'The Truth',       heading:"Some things don\u2019t need to be loud to be real.", text:"What I feel for you is quiet.\nBut it is one of the most genuine things\nI\u2019ve ever felt.", btnLabel:'Continue' },
    7: { icon:'fas fa-dove',               ornament:'Always',          heading:"So yeah\u2026 Happy Birthday.",              text:"I hope life gives you everything you deserve.\n\nAnd I genuinely, truly\u2014 mean that.", btnLabel:'Enter \u2192' },
  }

  return (
    <div id="birthdayFlow">
      <canvas ref={canvasRef} id="bdCanvas"></canvas>

      <audio ref={audioRef} id="bgAudio" loop>
        <source src="/song.mp3" type="audio/mpeg"/>
      </audio>

      {showPrompt && (
        <button id="bdMusicPrompt" onClick={() => { musicStarted.current = false; tryStartMusic() }}>
          <i className="fas fa-music"></i>&nbsp; Tap to start music
        </button>
      )}

      {/* Screens 1-7 */}
      {screens.map(n => {
        const d = screenData[n]
        const isActive = screen === n && !exiting
        const isExit   = screen === n && exiting
        return (
          <div key={n} className={`bd-screen${isActive?' active':''}${isExit?' exiting':''}`} id={`bdScreen${n}`}>
            <i className={`bd-icon ${d.icon}`}></i>
            <div className="bd-ornament">{d.ornament}</div>
            {n === 1
              ? <h1 className="bd-heading">{d.heading}</h1>
              : <h2 className="bd-heading">{d.heading}</h2>
            }
            {d.text.split('\n').map((line, i) =>
              line === '' ? <div key={i} style={{ height: 'clamp(3px, 0.6vh, 6px)' }} /> : <p key={i} className="bd-text">{line}</p>
            )}
            <button className="bd-btn" onClick={() => n === 1 ? bdStart() : goNext(n)}>
              <span>{d.btnLabel}</span> <i className="fas fa-chevron-right"></i>
            </button>
          </div>
        )
      })}

      {/* Final Screen */}
      <div className={`bd-screen${screen==='final'&&!exiting?' active':''}${olsActive?' ols-active':''}`} id="bdScreenFinal">
        <div className="ols-glow-blob"></div>
        <div className="ols-vignette"></div>

        {/* Floating stars for cosmic effect */}
        <div className="ols-cosmos">
          {[...Array(12)].map((_,i) => (
            <span key={i} className="ols-star" style={{
              left: `${Math.round(8 + i * 7.2)}%`,
              top: `${Math.round(10 + (i % 5) * 18)}%`,
              animationDelay: `${(i * 0.4).toFixed(1)}s`,
              fontSize: `${0.4 + (i % 3) * 0.25}rem`
            }}>✦</span>
          ))}
        </div>

        <div className="ols-content">
          <div className="bd-ornament ols-ornament">OneLastSmile</div>

          <div className="ols-heart-beat ols-line ols-line-0">
            <i className="fas fa-heart" style={{ color: 'var(--primary-color)', fontSize: '2rem' }}></i>
          </div>

          <h2 className="bd-heading ols-heading ols-line ols-line-1">One Last Smile.</h2>

          <p className="bd-text ols-sub ols-line ols-line-2">
            This was never just a page&hellip;<br/>
            It was everything I couldn&rsquo;t say out loud.
          </p>

          <p className="bd-text ols-support ols-line ols-line-3">
            If this is where it ends,<br/>
            let it end beautifully.
          </p>

          {/* One-time warning */}
          <p className="ols-once-warning ols-line ols-line-4">
            <i className="fas fa-lock" style={{ fontSize: '0.75rem', marginRight: '6px' }}></i>
            You can only see this once. Read every word slowly.
          </p>

          <button className="bd-btn bd-enter-btn ols-btn ols-line ols-line-5" id="enterBtn" onClick={bdEnter}>
            <span>One Last Smile</span>
            <i className="fas fa-arrow-right"></i>
          </button>
          <p className="ols-signature ols-line ols-line-6">&mdash; with love, Swapnadip</p>
        </div>
      </div>

      {/* Step dots */}
      {dotsVisible && (
        <div id="bdDots">
          {screens.map(n => (
            <span key={n} className={`bd-dot${screen===n?' active':''}`}></span>
          ))}
        </div>
      )}

      {/* Blackout overlay */}
      <div id="olsBlackout"></div>
    </div>
  )
}
