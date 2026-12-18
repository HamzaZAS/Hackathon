import { Confidence, Safety } from '../components/ResultDetails.jsx'

export default function Unclear({ t, result, reset }) {
  const tips = result.retake_tips.length ? result.retake_tips : t.tips
  return (
    <section className="flow-card">
      <Confidence t={t} level={result.confidence} />
      <h1>{t.unclear}</h1>
      <ul className="standard-list">{tips.map((tip, i) => <li key={i}>{tip}</li>)}</ul>
      <Safety t={t} />
      <button className="primary" onClick={reset}>{t.new}</button>
    </section>
  )
}