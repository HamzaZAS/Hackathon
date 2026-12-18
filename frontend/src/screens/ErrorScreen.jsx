export default function ErrorScreen({ t, error, tips, retry, reset, sample }) {
  return (
    <section className="flow-card">
      <h1>{t.errorTitle}</h1>
      <p className="error-message" role="alert">{t[error] || t.ai_error}</p>
      {tips.length > 0 && <ul className="standard-list">{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}
      <div className="actions">
        <button className="primary" onClick={retry}>{t.retry}</button>
        <button className="secondary" onClick={reset}>{t.new}</button>
      </div>
      <button className="text-button" onClick={sample}>{t.sample}</button>
    </section>
  )
}