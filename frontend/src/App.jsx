import { useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Home from './screens/Home.jsx'
import Preview from './screens/Preview.jsx'
import Loading from './screens/Loading.jsx'
import Result from './screens/Result.jsx'
import Unclear from './screens/Unclear.jsx'
import ErrorScreen from './screens/ErrorScreen.jsx'
import { diagnose, preparePhoto } from './lib/photo.js'
import en from './i18n/en.json'
import ur from './i18n/ur.json'
import hi from './i18n/hi.json'
import sampleEn from './i18n/sample-en.json'
import sampleUr from './i18n/sample-ur.json'
import sampleHi from './i18n/sample-hi.json'

const translations = { en, ur, hi }
const sampleTranslations = { en: sampleEn, ur: sampleUr, hi: sampleHi }
const languages = { en: 'English', ur: 'اردو', hi: 'हिन्दी' }
const photoTypes = 'image/jpeg,image/png,image/webp'

function savedLanguage() {
  try {
    const value = localStorage.getItem('crop-doctor-language')
    return Object.hasOwn(translations, value) ? value : 'en'
  } catch {
    return 'en'
  }
}

export default function App() {
  const [language, setLanguage] = useState(savedLanguage)
  const [screen, setScreen] = useState('home')
  const [photo, setPhoto] = useState(null)
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [errorTips, setErrorTips] = useState([])
  const [sampleId, setSampleId] = useState('tomato')
  const [pendingSection, setPendingSection] = useState('')
  const camera = useRef(null)
  const gallery = useRef(null)
  const main = useRef(null)
  const t = translations[language]
  const sampleCopy = sampleTranslations[language]
  const samples = {
    tomato: { crop: t.sampleCrop, problem: t.sampleProblem, summary: t.sampleSummary, lists: t.sampleLists },
    cucumber: sampleCopy.cucumber,
    pepper: sampleCopy.pepper,
  }
  const activeSample = samples[sampleId]
  const rtl = language === 'ur'

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    try { localStorage.setItem('crop-doctor-language', language) } catch { /* Storage is optional. */ }
  }, [language, rtl])

  useEffect(() => {
    if (!photo) {
      setUrl('')
      return
    }
    const next = URL.createObjectURL(photo)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [photo])

  useEffect(() => {
    if (screen !== 'home') {
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [screen])

  useEffect(() => {
    if (screen !== 'home' || !pendingSection) return
    const target = document.getElementById(pendingSection)
    setPendingSection('')
    if (!target) return
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    target.focus({ preventScroll: true })
    target.scrollIntoView({ behavior, block: 'start' })
  }, [screen, pendingSection])

  function reset() {
    setPhoto(null)
    setResult(null)
    setPendingSection('')
    setScreen('home')
    window.scrollTo(0, 0)
  }

  function jumpToSection(sectionId) {
    if (screen === 'loading') return
    if (screen !== 'home') {
      setPhoto(null)
      setResult(null)
      setPendingSection(sectionId)
      setScreen('home')
      return
    }
    const target = document.getElementById(sectionId)
    if (!target) return
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    target.focus({ preventScroll: true })
    target.scrollIntoView({ behavior, block: 'start' })
  }

  function showSample() {
    setPhoto(null)
    setSampleId('tomato')
    setScreen('demo')
  }

  async function selectPhoto(event) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    setScreen('loading')
    setPhoto(null)
    try {
      setPhoto(await preparePhoto(file))
      setScreen('preview')
    } catch {
      setError('bad_file')
      setErrorTips([])
      setScreen('error')
    }
  }

  async function check() {
    if (!photo) return
    setScreen('loading')
    try {
      const data = await diagnose(photo, language)
      setResult(data)
      setScreen(!data.is_plant_photo || data.confidence === 'low' || data.retake_tips.length ? 'unclear' : 'result')
    } catch (failure) {
      setError(failure.message)
      setErrorTips(failure.tips || [])
      setScreen('error')
    }
  }

  return (
    <>
      <Navbar
        t={t}
        language={language}
        languages={languages}
        onLanguageChange={setLanguage}
        screen={screen}
        onHome={reset}
        onJump={jumpToSection}
        onSample={showSample}
      />
      <input ref={camera} hidden type="file" accept={photoTypes} capture="environment" onChange={selectPhoto} />
      <input ref={gallery} hidden type="file" accept={photoTypes} onChange={selectPhoto} />
      <main className="shell" ref={main} tabIndex={-1}>
        {screen === 'home' && <Home t={t} language={language} take={() => camera.current.click()} choose={() => gallery.current.click()} sample={showSample} />}
        {screen === 'preview' && <Preview t={t} url={url} choose={() => gallery.current.click()} check={check} />}
        {screen === 'loading' && <Loading t={t} />}
        {screen === 'result' && <Result t={t} result={result} language={language} reset={reset} url={url} />}
        {screen === 'unclear' && <Unclear t={t} result={result} reset={reset} />}
        {screen === 'error' && <ErrorScreen t={t} error={error} tips={errorTips} retry={photo ? check : () => gallery.current.click()} reset={reset} sample={showSample} />}
        {screen === 'demo' && (
          <>
            <div className="sample-picker" role="group" aria-label={sampleCopy.demoPicker}>
              {Object.entries(samples).map(([id, entry]) => (
                <button key={id} className="secondary" aria-pressed={id === sampleId} onClick={() => setSampleId(id)}>
                  {entry.crop}
                </button>
              ))}
            </div>
            <Result key={sampleId} t={t} result={{
              crop: activeSample.crop,
              likely_problem: activeSample.problem,
              confidence: 'medium',
              spoken_summary: activeSample.summary,
              ...activeSample.lists,
            }} language={language} reset={reset} demo />
          </>
        )}
      </main>
    </>
  )
}