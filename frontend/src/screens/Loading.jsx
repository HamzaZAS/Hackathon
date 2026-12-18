import { useEffect, useState } from 'react'
import { FieldLens } from '../components/StoryArt.jsx'
import './story.css'
import './loading.css'

export default function Loading({ t }) {
  const [step, setStep] = useState(0)
  const stages = t.working.length

  useEffect(() => {
    if (step >= stages - 1) return
    const timer = window.setTimeout(() => setStep(step + 1), 2800)
    return () => window.clearTimeout(timer)
  }, [step, stages])

  return (
    <section className="field-home loading-field" aria-labelledby="loading-title">
      <div className="story-chapter chapter-photos in-view">
        <div className="chapter-inner">
          <FieldLens />
          <div className="chapter-copy">
            <div role="status" aria-atomic="true">
              <h1 id="loading-title">{t.working[step]}</h1>
            </div>
            <div className="loading-field-line" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  )
}