import { useEffect, useState } from 'react'
import Botanical from '../components/Botanical.jsx'

export default function Loading({ t }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setStep((n) => Math.min(n + 1, 2)), 2800)
    return () => clearInterval(timer)
  }, [])
  return <section className="flow-card loading" aria-busy="true"><Botanical compact /><h1 role="status">{t.working[step]}</h1></section>
}