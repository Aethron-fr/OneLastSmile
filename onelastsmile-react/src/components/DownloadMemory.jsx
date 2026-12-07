import { memo, useState } from 'react'
import { useReveal } from '../hooks/useReveal'

export default memo(function DownloadMemory() {
  const ref = useReveal()
  const [downloading, setDownloading] = useState(false)

  const handleDownload = async (e) => {
    e.preventDefault()
    if (downloading) return
    setDownloading(true)
    try {
      // Vercel cleanUrls strips .html and may 404 on .html, so try both
      let res = await fetch('/OneLastSmile-memory.html')
      if (!res.ok) {
        res = await fetch('/OneLastSmile-memory')
      }
      if (!res.ok) throw new Error('Download failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'OneLastSmile-memory.html'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      // Fallback to direct navigation
      window.open('/OneLastSmile-memory', '_blank', 'noopener,noreferrer')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <section ref={ref} className="download-memory-section" style={{
      padding: '60px 20px',
      textAlign: 'center',
      background: 'transparent',
      position: 'relative',
      zIndex: 10
    }}>
      <div className="reveal active" style={{
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        borderRadius: '24px',
        padding: '40px 30px',
        maxWidth: '500px',
        margin: '0 auto',
        backdropFilter: 'blur(10px)'
      }}>
        <i className="fas fa-gift" style={{ fontSize: '2.5rem', color: 'var(--primary-color)', marginBottom: '20px' }}></i>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: '#fff', marginBottom: '15px' }}>A Keepsake For You</h2>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '30px', lineHeight: '1.6' }}>
          Some memories are too precious to leave behind in the digital void.
          <br/>
          I saved a piece of this story just for you. Keep it safe, as a reminder of what this meant.
        </p>
        <a 
          href="/OneLastSmile-memory.html" 
          download="OneLastSmile-memory.html"
          onClick={handleDownload}
          className="btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}
        >
          <i className="fas fa-download"></i>
          {downloading ? 'Preparing...' : 'Download This Memory'}
        </a>
      </div>
    </section>
  )
})
