import { Confidence, Listen, Safety } from '../components/ResultDetails.jsx'

export default function Result({ t, result, language, reset, demo, url }) {
  return (
    <article className="flow-card">
      <header className="result-head">
        <div>
          <p>{demo ? t.demo : t.result} · {result.crop}</p>
          <h1>{result.likely_problem}</h1>
          <Confidence t={t} level={result.confidence} />
        </div>
        {url && <img className="result-photo" src={url} alt={t.preview} />}
      </header>
      <Safety t={t} />
      <Listen t={t} language={language} summary={result.spoken_summary} />
      <div className="result-sections">
        {Object.entries(t.sections).map(([key, label]) => result[key]?.length > 0 && (
          <section className="result-section" key={key}>
            <h2>{label}</h2>
            <ul className="standard-list">{result[key].map((item, i) => <li key={i}>{item}</li>)}</ul>
          </section>
        ))}
      </div>
      <button className="primary" onClick={reset}>{t.new}</button>
    </article>
  )
}