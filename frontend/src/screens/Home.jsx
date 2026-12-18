import { useEffect, useRef, useState } from 'react'
import FieldScene from '../components/FieldScene.jsx'
import { FieldLens, LeafPrint, Meadow, Sunflowers } from '../components/StoryArt.jsx'
import stories from '../i18n/story.js'
import './field.css'
import './story.css'

let opened = false

function Chapter({ className, title, children, art }) {
  return <section className={'story-chapter ' + className} data-chapter>
    <div className="chapter-inner">{art}<div className="chapter-copy"><h2>{title}</h2>{children}</div></div>
  </section>
}

export default function Home({ t, take, choose, sample, language }) {
  const story = stories[language] || stories.en
  const page = useRef(null)
  const [intro, setIntro] = useState(() => !opened && !matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    opened = true
    if (!intro) return
    const dismiss = () => setIntro(false)
    const timer = setTimeout(dismiss, 3200)
    const events = ['pointerdown', 'keydown', 'scroll']
    events.forEach((event) => window.addEventListener(event, dismiss, { once: true, passive: true }))
    return () => {
      clearTimeout(timer)
      events.forEach((event) => window.removeEventListener(event, dismiss))
    }
  }, [intro])

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.classList.toggle('in-view', entry.isIntersecting)
    }, { threshold: 0.12 })
    page.current.querySelectorAll('[data-chapter]').forEach((chapter) => observer.observe(chapter))
    return () => observer.disconnect()
  }, [])

  function jump(id) {
    const target = document.getElementById(id)
    target.focus({ preventScroll: true })
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
  }

  const [first, ...rest] = t.name.split(' ')
  return <div className="field-home" ref={page}>
    {intro && <div className="sunflower-opening" aria-hidden="true"><Sunflowers /><span>{t.name}</span></div>}
    <section className="field-hero" aria-labelledby="intro">
      <FieldScene />
      <div className="field-title">
        <h1 id="intro" tabIndex={-1}><span>{first}</span> <strong>{rest.join(' ')}</strong></h1>
        <p>{t.intro}</p>
        <button className="field-jump" onClick={() => jump('upload-title')}>{t.check} <b aria-hidden="true">↓</b></button>
        <button className="story-link" onClick={() => jump('story-start')}>{story.explore} <span aria-hidden="true">↓</span></button>
      </div>
    </section>
    <Chapter className="chapter-leaf" title={<span id="story-start" tabIndex={-1}>{story.notice}</span>} art={<LeafPrint />}>
      <p>{story.noticeBody}</p><p>{story.noticeDetail}</p>
    </Chapter>
    <Chapter className="chapter-meadow" title={story.meadow} art={<Meadow />}><p>{story.meadowBody}</p></Chapter>
    <Chapter className="chapter-steps" title={<span id="how-it-works" tabIndex={-1}>{story.how}</span>} art={<FieldLens />}>
      <ol className="story-steps">{story.steps.map(([title, detail]) => <li key={title}><strong>{title}</strong><p>{detail}</p></li>)}</ol>
    </Chapter>
    <section className="story-chapter chapter-photos" data-chapter aria-labelledby="upload-title">
      <div className="chapter-inner">
        <FieldLens />
        <div className="upload-panel">
          <h2 id="upload-title" tabIndex={-1}>{t.check}</h2><p>{t.one}</p>
          <div className="photo-buttons">
            <button className="primary" onClick={take}><i className="camera-icon" aria-hidden="true" />{t.take}</button>
            <button className="secondary" onClick={choose}><i className="picture-icon" aria-hidden="true" />{t.choose}</button>
          </div>
          <button className="text-button" onClick={sample}>{t.sample} <span aria-hidden="true">↗</span></button>
          <p className="privacy">{t.privacy}</p>
          <details className="field-tips"><summary>{t.guide}</summary><ul>{t.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul></details>
        </div>
      </div>
    </section>
    <section className="story-closing">
      <h2>{story.closing}</h2><p>{story.closingBody}</p>
      <button className="story-link" onClick={() => jump('intro')}>{story.top} <span aria-hidden="true">↑</span></button>
    </section>
  </div>
}