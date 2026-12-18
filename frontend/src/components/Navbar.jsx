import { useEffect, useState } from 'react'

function TickerGroup({ items, hidden = false }) {
  return (
    <div className="nav-ticker-group" aria-hidden={hidden || undefined}>
      {items.map((item, index) => (
        <span className="nav-ticker-item" key={index}>
          <span className="nav-ticker-sep" aria-hidden="true">✦</span>
          <strong className="nav-ticker-highlight">{item.highlight}</strong>
          <span>{item.text}</span>
        </span>
      ))}
    </div>
  )
}

export default function Navbar({
  t,
  language,
  languages,
  onLanguageChange,
  screen,
  onHome,
  onJump,
  onSample,
}) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const isLoading = screen === 'loading'
  const lockLanguage = isLoading || screen === 'result' || screen === 'unclear'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [screen, language])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  function handleJump(targetId) {
    setMenuOpen(false)
    onJump(targetId)
  }

  function handleSample() {
    setMenuOpen(false)
    onSample()
  }

  return (
    <header className={`topbar ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav-ticker" role="region" aria-label={t.name}>
        <div className="nav-ticker-track">
          <TickerGroup items={t.nav.ticker} />
          <TickerGroup items={t.nav.ticker} hidden />
        </div>
      </div>

      <div className="nav-pill-wrap">
        <nav className="nav-pill" aria-label={t.name}>
          <button
            type="button"
            className="wordmark"
            onClick={() => {
              setMenuOpen(false)
              onHome()
            }}
            disabled={isLoading}
          >
            <span className="brand-icon" aria-hidden="true"><i /><i /></span>
            <span className="wordmark-text">{t.name}</span>
          </button>

          <div className="nav-actions">
            <div className="nav-links">
              <button
                type="button"
                className="nav-link"
                onClick={() => handleJump('story-start')}
                disabled={isLoading}
              >
                {t.nav.story}
              </button>
              <button
                type="button"
                className="nav-link"
                onClick={() => handleJump('how-it-works')}
                disabled={isLoading}
              >
                {t.nav.how}
              </button>
              <button
                type="button"
                className="nav-link"
                aria-current={screen === 'demo' ? 'page' : undefined}
                onClick={handleSample}
                disabled={isLoading}
              >
                {t.nav.examples}
              </button>
            </div>

            <span className="nav-dash" aria-hidden="true" />

            <label className="language">
              <span className="sr-only">{t.language}</span>
              <select
                value={language}
                onChange={(event) => onLanguageChange(event.target.value)}
                disabled={lockLanguage}
              >
                {Object.entries(languages).map(([code, label]) => (
                  <option value={code} lang={code} key={code}>{label}</option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="nav-cta"
              onClick={() => handleJump('upload-title')}
              disabled={isLoading}
            >
              <span>{t.nav.cta}</span>
            </button>

            <button
              type="button"
              className="nav-menu-btn"
              aria-expanded={menuOpen}
              aria-label={t.nav.menu}
              onClick={() => setMenuOpen((open) => !open)}
              disabled={isLoading}
            >
              <span className="nav-menu-bars" aria-hidden="true"><i /><i /></span>
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="nav-mobile-drawer">
            <button type="button" className="nav-drawer-link" onClick={() => handleJump('story-start')} disabled={isLoading}>
              {t.nav.story}
            </button>
            <button type="button" className="nav-drawer-link" onClick={() => handleJump('how-it-works')} disabled={isLoading}>
              {t.nav.how}
            </button>
            <button
              type="button"
              className="nav-drawer-link"
              aria-current={screen === 'demo' ? 'page' : undefined}
              onClick={handleSample}
              disabled={isLoading}
            >
              {t.nav.examples}
            </button>
            <button type="button" className="nav-cta nav-drawer-cta" onClick={() => handleJump('upload-title')} disabled={isLoading}>
              <span>{t.nav.cta}</span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
