import { useEffect, useState } from 'react'

export function Confidence({ t, level }) {
  return <span className={'confidence ' + level}>{t.confidence} · {t.levels[level]}</span>
}

export function Safety({ t }) {
  return <aside className="safety">{t.safety}</aside>
}

export function Listen({ t, language, summary }) {
  const [voice, setVoice] = useState(null)
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    const synth = window.speechSynthesis
    if (!synth) return
    const refresh = () => setVoice(synth.getVoices().find((item) => item.lang.split(/[-_]/)[0] === language) || null)
    refresh()
    synth.addEventListener('voiceschanged', refresh)
    return () => {
      synth.removeEventListener('voiceschanged', refresh)
      synth.cancel()
    }
  }, [language, summary])

  function speak() {
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const message = new SpeechSynthesisUtterance(summary + ' ' + t.safety)
    message.voice = voice
    message.lang = voice.lang
    message.onend = message.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(message)
  }

  if (!summary) return null
  return (
    <div className="summary">
      {voice ? <button className="secondary" onClick={speak}>{speaking ? t.stop : t.listen}</button> : <p className="voice-note">{t.noVoice}</p>}
      <p>{summary}</p>
    </div>
  )
}