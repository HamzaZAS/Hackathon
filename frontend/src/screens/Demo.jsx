import { useEffect, useRef } from 'react'
import FieldScene from '../components/FieldScene.jsx'
import { FieldLens } from '../components/StoryArt.jsx'
import { Confidence, Listen, Safety } from '../components/ResultDetails.jsx'
import './field.css'
import './story.css'
import './demo.css'

function CropSpecimen({ sampleId }) {
  return (
    <div className={`leaf-print art-frame demo-specimen specimen-${sampleId}`} aria-hidden="true">
      <div className="specimen-badge-ring" />
      <div className="specimen-leaf">
        <i className="specimen-vein" />
        <span className="specimen-mark m1" />
        <span className="specimen-mark m2" />
        <span className="specimen-mark m3" />
        <span className="specimen-mark m4" />
      </div>
      <div className="study-lens" />
    </div>
  )
}

export default function Demo({ t, sampleCopy, samples, sampleId, onSelectSample, language, onCheck }) {
  const page = useRef(null)
  const activeSample = samples[sampleId]
  const result = {
    crop: activeSample.crop,
    likely_problem: activeSample.problem,
    confidence: 'medium',
    spoken_summary: activeSample.summary,
    ...activeSample.lists,
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('in-view', entry.isIntersecting)
        }
      },
      { threshold: 0.12 },
    )
    page.current?.querySelectorAll('[data-chapter]').forEach((chapter) => observer.observe(chapter))
    return () => observer.disconnect()
  }, [sampleId])

  const actionKeys = ['low_cost_actions', 'prevention', 'see_expert_if']

  return (
    <div className="field-home demo-page" ref={page}>
      <section className="field-hero demo-hero" aria-labelledby="demo-title">
        <FieldScene />
        <div className="field-title demo-hero-copy">

          <h1 id="demo-title" tabIndex={-1}>
            <strong>{result.crop}</strong>
          </h1>

          <p>{t.demo}</p>
          <div className="demo-crop-tabs" role="group" aria-label={sampleCopy.demoPicker}>
            {Object.entries(samples).map(([id, entry]) => (
              <button
                key={id}
                type="button"
                className={`demo-crop-tab crop-${id}`}
                aria-pressed={id === sampleId}
                onClick={() => onSelectSample(id)}
              >
                <b className="demo-tab-dot" aria-hidden="true" />
                <span>{entry.crop}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="story-chapter chapter-leaf in-view" data-chapter key={`overview-${sampleId}`}>
        <div className="chapter-inner">
          <CropSpecimen sampleId={sampleId} />
          <div className="chapter-copy demo-overview">
            <div className="demo-meta-row">
              <Confidence t={t} level={result.confidence} />
            </div>
            <h2>{result.likely_problem}</h2>
            <Listen t={t} language={language} summary={result.spoken_summary} />
            <Safety t={t} />
          </div>
        </div>
      </section>

      <section className="story-chapter chapter-meadow" data-chapter key={`clues-${sampleId}`}>
        <div className="chapter-inner">
          <div className="chapter-copy demo-clues-wrap">
            <h2>{t.sections.what_i_see}</h2>
            <div className="demo-clues-grid">
              {result.what_i_see?.length > 0 && (
                <article className="demo-paper-card">

                  <ul className="standard-list">
                    {result.what_i_see.map((item, idx) => <li key={idx}>{item}</li>)}
                  </ul>
                </article>
              )}
              {result.other_possibilities?.length > 0 && (
                <article className="demo-paper-card demo-paper-card-alt">
                  <h3>{t.sections.other_possibilities}</h3>
                  <ul className="standard-list">
                    {result.other_possibilities.map((item, idx) => <li key={idx}>{item}</li>)}
                  </ul>
                </article>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="story-chapter chapter-steps" data-chapter key={`actions-${sampleId}`}>
        <div className="chapter-inner">
          <FieldLens />
          <div className="chapter-copy">
            <h2>{t.sections.low_cost_actions}</h2>
            <ol className="story-steps demo-action-steps">
              {actionKeys.map((key) => result[key]?.length > 0 && (
                <li key={key} className={key === 'see_expert_if' ? 'demo-step-expert' : undefined}>
                  {key !== actionKeys[0] && <strong>{t.sections[key]}</strong>}
                  <ul className="standard-list">
                    {result[key].map((item, idx) => <li key={idx}>{item}</li>)}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="story-closing demo-closing">
        <h2>{t.check}</h2>
        <p>{t.one}</p>
        <button type="button" className="field-jump demo-closing-btn" onClick={onCheck}>
          <span>{t.new}</span>
          <b aria-hidden="true">↗</b>
        </button>
      </section>
    </div>
  )
}
