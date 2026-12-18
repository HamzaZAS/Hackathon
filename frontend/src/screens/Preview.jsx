import { Sunflowers } from '../components/StoryArt.jsx'

export default function Preview({ t, url, choose, check }) {
  return <section className="flow-card field-preview">
    <Sunflowers />
    <div className="preview-paper">
      <h1>{t.preview}</h1>
      <img className="photo-preview" src={url} alt={t.preview} />
      <div className="actions">
        <button className="primary" onClick={check}>{t.submit}</button>
        <button className="secondary" onClick={choose}>{t.retake}</button>
      </div>
      <p>{t.privacy}</p>
    </div>
  </section>
}