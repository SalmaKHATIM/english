'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, BadgeCheck, BookOpen,
  Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Compass,
  Crown, Flame, Globe2, Headphones, LockKeyhole, MessageCircle, Mic, MicOff,
  RotateCcw, Send, Settings2, Sparkles, Volume2, X,
} from 'lucide-react'

export const COUNTRIES = [
  { order: 0, name: 'New York', country: 'United States', demonym: 'American', flag: 'US', accent: 'General American', language: 'en-US', color: 'cyan', description: 'Find your rhythm in the city that never runs out of conversation.', landmark: 'A city of a million little stories.' },
  { order: 1, name: 'London', country: 'United Kingdom', demonym: 'British', flag: 'UK', accent: 'Southern British', language: 'en-GB', color: 'violet', description: 'From the Tube to the tea shop, follow the turns of everyday London.', landmark: 'A little tradition, a lot of character.' },
  { order: 2, name: 'Sydney', country: 'Australia', demonym: 'Australian', flag: 'AU', accent: 'General Australian', language: 'en-AU', color: 'orange', description: 'Make the most of the harbour, the local lingo, and a sunny arvo.', landmark: 'Good conversations travel well.' },
] as const

export type Country = typeof COUNTRIES[number]
export type Mission = {
  mission_id: string
  country_order: number
  position: number
  title: string
  category: string
  scenario: string
  prompt: string
  options: string[]
  accent_note: string
  xp: number
}
export type FinalQuestion = {
  question_id: string
  country_order: number
  skill: string
  prompt: string
  options: string[]
}
export type Profile = { full_name: string; english_level: string; learning_goals: string[] }
export type Progress = {
  active_country: number
  completed_missions: string[]
  completed_journeys: number[]
  xp: number
  streak_days: number
}
export type Activity = { id: string; event_type: string; skill: string | null; score: number | null; created_at: string; country_order: number | null }

export function DashboardPanel({
  profile, progress, activities, missions, onNavigate, onContinue,
}: {
  profile: Profile; progress: Progress; activities: Activity[]; missions: Mission[]
  onNavigate: (page: string) => void; onContinue: () => void
}) {
  const country = COUNTRIES[progress.active_country] ?? COUNTRIES[0]
  const completed = progress.completed_missions.length
  const allMissions = missions.length || 15
  const nextMission = missions.find((mission) => mission.country_order === country.order && !progress.completed_missions.includes(mission.mission_id))
  const completion = Math.min(100, Math.round((completed / allMissions) * 100))
  const recent = activities.slice(0, 4)

  return (
    <div className="page-stack">
      <div className="welcome-row"><div><p className="eyebrow">YOUR NEXT CHAPTER</p><h1>Good to see you, {profile.full_name?.split(' ')[0] || 'traveler'}.</h1><p className="muted">A few minutes of practice can take you a long way.</p></div><button className="button button-outline" onClick={() => onNavigate('journeys')}><Compass size={16} /> All journeys</button></div>
      <section className={`dashboard-hero country-${country.color}`}>
        <div className="dashboard-hero-sheen" />
        <div className="dashboard-hero-content"><span className="status-pill"><span className="status-pulse" /> CURRENT JOURNEY · {String(country.order + 1).padStart(2, '0')}</span><p className="hero-kicker">{country.country} / {country.accent}</p><h2>{country.name}<span className="hero-period">.</span></h2><p>{nextMission ? `Up next: ${nextMission.title}` : 'Your final destination check is ready.'}</p><button className="button button-primary" onClick={onContinue}>{nextMission ? 'Continue journey' : 'Take final check'} <ArrowRight size={15} /></button></div>
        <div className="journey-progress-ring" style={{ '--progress': `${completion}%` } as React.CSSProperties}><span><strong>{completion}%</strong><small>COMPLETE</small></span></div>
        <span className="hero-orbit hero-orbit-one" /><span className="hero-orbit hero-orbit-two" />
      </section>
      <div className="stat-grid">
        <StatCard icon={<Sparkles size={17} />} label="Total experience" value={progress.xp.toLocaleString()} detail="XP earned" tone="cyan" />
        <StatCard icon={<Flame size={17} />} label="Learning streak" value={`${progress.streak_days} days`} detail={progress.streak_days ? 'Keep the rhythm going' : 'Practice today to start'} tone="orange" />
        <StatCard icon={<BadgeCheck size={17} />} label="Journeys cleared" value={`${progress.completed_journeys.length} / 3`} detail="Destinations mastered" tone="violet" />
        <StatCard icon={<BookOpen size={17} />} label="Missions complete" value={`${completed} / ${allMissions}`} detail="Across all destinations" tone="mint" />
      </div>
      <div className="dashboard-columns">
        <section className="panel-card journey-overview"><div className="section-heading"><div><p className="eyebrow">THE WORLD IS OPEN</p><h2>Your journeys</h2></div><button className="icon-button" aria-label="View all journeys" onClick={() => onNavigate('journeys')}><ArrowRight size={17} /></button></div><div className="mini-destination-list">{COUNTRIES.map((place) => { const unlocked = place.order <= progress.active_country; const done = progress.completed_journeys.includes(place.order); return <button key={place.order} className={`mini-destination country-${place.color} ${!unlocked ? 'destination-locked' : ''}`} onClick={() => onNavigate('journeys')}><span className="mini-destination-number">0{place.order + 1}</span><span className="mini-destination-dot" /><span className="mini-destination-copy"><strong>{place.name}</strong><small>{place.accent}</small></span>{done ? <BadgeCheck size={17} className="success-icon" /> : unlocked ? <ArrowRight size={16} /> : <LockKeyhole size={16} className="muted-icon" />}</button> })}</div></section>
        <section className="panel-card recent-activity"><div className="section-heading"><div><p className="eyebrow">YOUR MOMENTUM</p><h2>Recent activity</h2></div><button className="icon-button" aria-label="View progress insights" onClick={() => onNavigate('analytics')}><ArrowRight size={17} /></button></div>{recent.length ? <div className="activity-list">{recent.map((item) => <ActivityRow key={item.id} item={item} />)}</div> : <div className="empty-activity"><span className="empty-icon"><Clock3 size={18} /></span><strong>Your story starts here</strong><p>Finish a mission to see your learning activity.</p><button className="text-link" onClick={onContinue}>Start a mission <ArrowRight size={13} /></button></div>}</section>
      </div>
      <section className="skill-nudge"><span className="nudge-icon"><AudioLines size={19} /></span><div><strong>Give your speaking practice a try</strong><p>Use your browser mic to practice a phrase and review the transcript.</p></div><button className="button button-outline" onClick={() => onNavigate('trainer')}>Open accent trainer <ArrowRight size={14} /></button></section>
    </div>
  )
}

function StatCard({ icon, label, value, detail, tone }: { icon: React.ReactNode; label: string; value: string; detail: string; tone: string }) {
  return <article className="stat-card"><span className={`stat-icon tone-${tone}`}>{icon}</span><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><small>{detail}</small></article>
}

function ActivityRow({ item }: { item: Activity }) {
  const country = item.country_order === null ? '' : COUNTRIES[item.country_order]?.name
  const title = item.event_type === 'mission_completed' ? 'Mission completed' : item.event_type === 'final_assessment' ? 'Final assessment' : item.event_type.replaceAll('_', ' ')
  return <div className="activity-row"><span className="activity-mark"><Check size={13} /></span><span className="activity-copy"><strong>{title}</strong><small>{[item.skill, country].filter(Boolean).join(' · ')}</small></span><span className="activity-date">{new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></div>
}

export function JourneysPanel({ progress, missions, onChoose, onOpenMissions }: {
  progress: Progress; missions: Mission[]; onChoose: (order: number) => void; onOpenMissions: () => void
}) {
  return <div className="page-stack"><div className="welcome-row"><div><p className="eyebrow">PICK A POSTCARD</p><h1>Where to next?</h1><p className="muted">Each place has its own expressions, pace, and everyday stories.</p></div></div><div className="journey-grid">{COUNTRIES.map((place) => { const unlocked = place.order <= progress.active_country; const complete = progress.completed_journeys.includes(place.order); const done = missions.filter((mission) => mission.country_order === place.order && progress.completed_missions.includes(mission.mission_id)).length; const total = missions.filter((mission) => mission.country_order === place.order).length || 5; return <article key={place.order} className={`journey-card country-${place.color} ${!unlocked ? 'journey-card-locked' : ''}`}><div className="journey-card-top"><span className="journey-order">JOURNEY 0{place.order + 1}</span>{complete ? <span className="journey-badge"><Check size={12} /> CLEARED</span> : unlocked ? <span className="journey-badge journey-badge-open">OPEN</span> : <span className="journey-badge journey-badge-locked"><LockKeyhole size={11} /> LOCKED</span>}</div><div className="journey-globe"><span>{place.flag}</span><div className="globe-ring" /><div className="globe-ring globe-ring-two" /></div><div className="journey-card-info"><p>{place.country} / {place.accent}</p><h2>{place.name}</h2><span className="journey-tagline">{place.landmark}</span><p className="journey-description">{place.description}</p><div className="journey-card-progress"><span><span>Mission progress</span><strong>{done}/{total}</strong></span><div className="progress-track"><i style={{ width: `${Math.round(done / total * 100)}%` }} /></div></div><button className={`button ${unlocked ? 'button-primary' : 'button-locked'}`} disabled={!unlocked} onClick={() => { onChoose(place.order); onOpenMissions() }}>{complete ? 'Explore again' : unlocked ? 'Enter journey' : 'Complete previous journey'} {unlocked ? <ArrowRight size={14} /> : <LockKeyhole size={14} />}</button></div></article> })}</div><p className="journey-footnote"><CircleHelp size={14} /> Complete a destination&apos;s missions and score 75% or more on its final check to unlock the next journey.</p></div>
}

export function MissionPanel({ countryOrder, missions, progress, onSubmit, onOpenAssessment }: {
  countryOrder: number; missions: Mission[]; progress: Progress; onSubmit: (missionId: string, answer: string) => Promise<{ correct: boolean; explanation: string; already_completed?: boolean }>; onOpenAssessment: () => void
}) {
  const country = COUNTRIES[countryOrder] ?? COUNTRIES[0]
  const countryMissions = missions.filter((mission) => mission.country_order === countryOrder).sort((a, b) => a.position - b.position)
  const completed = countryMissions.filter((mission) => progress.completed_missions.includes(mission.mission_id)).length
  const currentMission = countryMissions.find((mission) => !progress.completed_missions.includes(mission.mission_id))
  const [selected, setSelected] = useState('')
  const [result, setResult] = useState<{ correct: boolean; explanation: string } | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { setSelected(''); setResult(null) }, [currentMission?.mission_id])

  async function checkAnswer() {
    if (!currentMission || !selected || busy) return
    setBusy(true)
    try { setResult(await onSubmit(currentMission.mission_id, selected)) }
    catch { setResult({ correct: false, explanation: 'We couldn’t save that answer. Check your connection and try again.' }) }
    finally { setBusy(false) }
  }

  if (!currentMission) return <div className="page-stack"><div className="backline"><span className={`destination-dot dot-${country.color}`} /> {country.name} <ChevronRight size={13} /> Journey complete</div><section className="assessment-ready"><span className="assessment-ready-icon"><Crown size={22} /></span><p className="eyebrow">FINAL CHECKPOINT</p><h1>You&apos;ve covered the ground.</h1><p>Put your listening, grammar, vocabulary, pronunciation, and cultural knowledge together in a short assessment.</p><div className="assessment-ready-stats"><span><strong>6</strong><small>questions</small></span><span><strong>75%</strong><small>to pass</small></span><span><strong>+300</strong><small>bonus XP</small></span></div><button className="button button-primary button-large" onClick={onOpenAssessment}>Start final assessment <ArrowRight size={16} /></button></section></div>

  return <div className="page-stack"><div className="mission-topline"><div className="backline"><span className={`destination-dot dot-${country.color}`} /> {country.name} <ChevronRight size={13} /> Learning path</div><span className="xp-chip"><Sparkles size={13} /> {progress.xp} XP</span></div><div className="mission-columns"><aside className="mission-rail panel-card"><p className="eyebrow">YOUR ROUTE</p><h2>{country.name}</h2><p className="muted">{country.accent}</p><div className="mission-route">{countryMissions.map((mission) => { const done = progress.completed_missions.includes(mission.mission_id); const active = mission.mission_id === currentMission.mission_id; return <div key={mission.mission_id} className={`route-item ${done ? 'route-done' : ''} ${active ? 'route-active' : ''}`}><span className="route-node">{done ? <Check size={12} /> : String(mission.position).padStart(2, '0')}</span><span className="route-copy"><strong>{mission.title}</strong><small>{mission.category}</small></span></div> })}<div className="route-item route-final"><span className="route-node"><Crown size={12} /></span><span className="route-copy"><strong>Final assessment</strong><small>{completed === countryMissions.length ? 'Ready when you are' : 'Unlock after missions'}</small></span></div></div></aside><section className="mission-card panel-card"><div className="mission-heading"><div><p className="eyebrow">MISSION {String(currentMission.position).padStart(2, '0')} <span>—</span> {currentMission.category.toUpperCase()}</p><h1>{currentMission.title}</h1></div><span className="mission-reward"><Sparkles size={13} /> +{currentMission.xp} XP</span></div><div className="mission-progress"><div className="progress-track"><i style={{ width: `${completed / countryMissions.length * 100}%` }} /></div><span>{completed} of {countryMissions.length} completed</span></div><div className="scenario-card"><span className="scenario-label"><Compass size={13} /> THE SCENE</span><p>{currentMission.scenario}</p></div><h2 className="mission-question">{currentMission.prompt}</h2><fieldset className="answer-options" disabled={!!result}><legend className="sr-only">Choose your answer</legend>{currentMission.options.map((option, index) => <label key={option} className={`answer-option ${selected === option ? 'answer-selected' : ''}`}><input type="radio" name="mission-answer" value={option} checked={selected === option} onChange={() => setSelected(option)} /><span className="answer-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span><span className="answer-check"><Check size={14} /></span></label>)}</fieldset>{result && <div className={`feedback-box ${result.correct ? 'feedback-correct' : 'feedback-incorrect'}`} role="status"><span className="feedback-icon">{result.correct ? <Check size={15} /> : <X size={15} />}</span><span><strong>{result.correct ? 'Nicely done.' : 'Not quite yet.'}</strong><small>{result.explanation}</small></span></div>}<div className="mission-actions">{result?.correct ? <button className="button button-primary" onClick={() => { setResult(null); setSelected('') }}>Next mission <ArrowRight size={14} /></button> : <button className="button button-primary" onClick={checkAnswer} disabled={!selected || busy}>{busy ? 'Checking…' : result ? 'Try again' : 'Check answer'} {!busy && <ArrowRight size={14} />}</button>}<span><Headphones size={14} /> Learn a phrase, then try it out loud</span></div><div className="accent-note"><AudioLines size={14} /><span><strong>Accent note</strong>{currentMission.accent_note}</span></div></section></div></div>
}

export function FinalAssessmentPanel({ countryOrder, questions, onSubmit, onBack }: {
  countryOrder: number; questions: FinalQuestion[]; onSubmit: (answers: { question_id: string; answer: string }[]) => Promise<{ passed: boolean; score: number }>; onBack: () => void
}) {
  const country = COUNTRIES[countryOrder] ?? COUNTRIES[0]
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [result, setResult] = useState<{ passed: boolean; score: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [review, setReview] = useState(false)
  const enough = questions.length > 0 && questions.every((question) => answers[question.question_id])

  async function submit() {
    if (!enough || busy) return
    setError(''); setBusy(true)
    try { setResult(await onSubmit(questions.map((question) => ({ question_id: question.question_id, answer: answers[question.question_id] })))) }
    catch { setError('We couldn’t save your assessment. Please try again.') }
    finally { setBusy(false) }
  }

  if (result) return <div className="page-stack"><div className="backline"><button className="text-link" onClick={onBack}><ChevronLeft size={14} /> Back to learning path</button></div><section className={`assessment-result ${result.passed ? 'assessment-pass' : 'assessment-retry'}`}><span className="assessment-result-icon">{result.passed ? <Crown size={25} /> : <RotateCcw size={24} />}</span><p className="eyebrow">{result.passed ? 'CHECKPOINT CLEARED' : 'ONE MORE ROUND'}</p><h1>{result.passed ? 'A new place just opened up.' : 'You’re closer than you think.'}</h1><p>{result.passed ? `You passed the ${country.name} checkpoint. Your next journey is now unlocked.` : 'You need 75% to unlock the next destination. Review your mission notes and take another try.'}</p><div className="result-score"><strong>{result.score}%</strong><span>FINAL SCORE</span></div><button className="button button-primary button-large" onClick={onBack}>{result.passed ? 'Continue exploring' : 'Review missions'} <ArrowRight size={16} /></button></section></div>

  return <div className="page-stack"><div className="mission-topline"><div className="backline"><button className="text-link" onClick={onBack}><ChevronLeft size={14} /> Back to {country.name}</button></div><span className="xp-chip"><Crown size={13} /> FINAL CHECKPOINT</span></div><section className="final-assessment panel-card"><div className="final-heading"><div><p className="eyebrow">JOURNEY {String(countryOrder + 1).padStart(2, '0')} / FINAL ASSESSMENT</p><h1>Put it all together.</h1><p className="muted">Six questions across the skills you’ve practiced. Score 75% to unlock your next destination.</p></div><div className="score-target"><strong>75%</strong><small>PASS MARK</small></div></div><div className="final-question-list">{questions.map((question, index) => <fieldset key={question.question_id} className="final-question"><legend><span className="final-question-index">{String(index + 1).padStart(2, '0')}</span><span><small>{question.skill}</small>{question.prompt}</span></legend><div className="final-options">{question.options.map((option, optionIndex) => <label key={option} className={`final-option ${answers[question.question_id] === option ? 'answer-selected' : ''}`}><input type="radio" name={question.question_id} value={option} checked={answers[question.question_id] === option} onChange={() => setAnswers((current) => ({ ...current, [question.question_id]: option }))} /><span className="answer-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span></label>)}</div></fieldset>)}</div>{error && <p className="form-error" role="alert">{error}</p>}<div className="final-submit-row"><span>{Object.keys(answers).length} / {questions.length} answered</span><button className="button button-primary" onClick={submit} disabled={!enough || busy}>{busy ? 'Scoring…' : 'Submit assessment'} <ArrowRight size={15} /></button></div></section></div>
}

type SpeechRecognitionResultLike = { isFinal: boolean; 0: { transcript: string } }
type SpeechRecognitionEventLike = { results: ArrayLike<SpeechRecognitionResultLike> }
type SpeechRecognitionLike = { lang: string; interimResults: boolean; continuous: boolean; onresult: ((event: SpeechRecognitionEventLike) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; stop: () => void }
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }

export function TrainerPanel({ countryOrder, onSave }: { countryOrder: number; onSave: (countryOrder: number, sentence: string, transcript: string, duration: number) => Promise<void> }) {
  const [place, setPlace] = useState(countryOrder)
  const [recording, setRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [sentenceIndex, setSentenceIndex] = useState(0)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const recognition = useRef<SpeechRecognitionLike | null>(null)
  const country = COUNTRIES[place]
  const phrases = [
    ['Could I get a small coffee, please?', 'Take the next block and hang a left.', 'I’m here to study design.'],
    ['Could I have a tea with milk, please?', 'It’s just round the corner.', 'I’m studying at university.'],
    ['How ya going?', 'The ferry leaves in ten minutes.', 'Let’s meet up this arvo.'],
  ]
  const sentence = phrases[place][sentenceIndex % phrases[place].length]
  const browserSpeech = typeof window !== 'undefined' ? window as SpeechWindow : null
  const supported = Boolean(browserSpeech?.SpeechRecognition || browserSpeech?.webkitSpeechRecognition)

  useEffect(() => { setPlace(countryOrder) }, [countryOrder])
  useEffect(() => () => recognition.current?.stop(), [])

  function listen() {
    if (!browserSpeech) return
    const Constructor = browserSpeech.SpeechRecognition ?? browserSpeech.webkitSpeechRecognition
    if (!Constructor) { setStatus('Speech recognition isn’t supported by this browser. Try a recent version of Chrome.'); return }
    setTranscript(''); setStatus(''); setStartedAt(Date.now())
    const instance = new Constructor()
    recognition.current = instance
    instance.lang = country.language
    instance.interimResults = true
    instance.continuous = false
    instance.onresult = (event) => { let spoken = ''; for (let index = 0; index < event.results.length; index += 1) spoken += `${event.results[index][0].transcript} `; setTranscript(spoken.trim()) }
    instance.onerror = () => { setRecording(false); setStatus('We couldn’t access speech recognition. Check your browser mic permission and try again.') }
    instance.onend = () => setRecording(false)
    try { instance.start(); setRecording(true) } catch { setRecording(false); setStatus('Couldn’t start the microphone. Please try again.') }
  }

  function speak() {
    if (!('speechSynthesis' in window)) { setStatus('Text-to-speech isn’t available in this browser.'); return }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(sentence)
    utterance.lang = country.language
    utterance.rate = 0.88
    window.speechSynthesis.speak(utterance)
  }

  async function savePractice() {
    if (!transcript) return
    setSaving(true); setStatus('')
    try { await onSave(place, sentence, transcript, startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0); setStatus('Practice saved to your progress.'); setTranscript('') }
    catch { setStatus('Couldn’t save your session. Check your connection and try again.') }
    finally { setSaving(false) }
  }

  return <div className="page-stack"><div className="welcome-row"><div><p className="eyebrow">SPEAKING STUDIO</p><h1>Find your voice.</h1><p className="muted">Listen, repeat, and get a transcript from your browser.</p></div><span className="mic-capability"><span className="status-pulse" /> MIC-ENABLED PRACTICE</span></div><div className="trainer-layout"><section className="trainer-main panel-card"><div className="trainer-country-switch" role="group" aria-label="Choose an accent"><span>PRACTICE ACCENT</span><div>{COUNTRIES.map((item) => <button key={item.order} className={place === item.order ? 'accent-tab accent-tab-active' : 'accent-tab'} onClick={() => { setPlace(item.order); setSentenceIndex(0); setTranscript(''); setStatus('') }}>{item.name}</button>)}</div></div><div className={`phrase-stage country-${country.color}`}><div className="phrase-stage-header"><span><span className={`destination-dot dot-${country.color}`} /> {country.accent}</span><span>PHRASE {String(sentenceIndex + 1).padStart(2, '0')} / 03</span></div><p className="practice-phrase">“{sentence}”</p><div className="phrase-actions"><button className="button button-outline" onClick={speak}><Volume2 size={15} /> Listen to phrase</button><button className={`button ${recording ? 'button-recording' : 'button-primary'}`} onClick={recording ? () => recognition.current?.stop() : listen} disabled={!supported && !recording}>{recording ? <><MicOff size={15} /> Stop recording</> : <><Mic size={15} /> Record your voice</>}</button></div><div className="phrase-hint"><AudioLines size={14} /> Use your browser&apos;s speech recognition; transcript quality depends on browser, language, and microphone.</div></div><div className="transcript-panel"><div className="transcript-heading"><span><span className="eyebrow">YOUR TRANSCRIPT</span><strong>{recording ? 'Listening…' : transcript ? 'Ready to review' : 'Nothing recorded yet'}</strong></span>{recording && <span className="listening-wave"><i /><i /><i /><i /><i /></span>}</div><div className="transcript-body">{transcript || <span className="muted">Your recognized words will appear here after you speak.</span>}</div>{transcript && <div className="transcript-match"><span><Sparkles size={13} /> Approximate text match</span><span>{Math.round((transcript.toLowerCase().trim().split(/\s+/).filter((word) => sentence.toLowerCase().includes(word)).length / Math.max(1, sentence.split(/\s+/).length)) * 100)}%</span><small>This compares recognized words only; it does not assess accent quality or phoneme accuracy.</small></div>}{status && <p className={status.startsWith('Practice saved') ? 'form-success' : 'form-error'} role="status">{status}</p>}{transcript && <div className="transcript-footer"><button className="text-link" onClick={() => { setTranscript(''); setStatus('') }}><RotateCcw size={13} /> Try again</button><button className="button button-outline" onClick={savePractice} disabled={saving}>{saving ? 'Saving…' : 'Save session'} <ArrowRight size={14} /></button></div>}</div><button className="text-link phrase-next" onClick={() => { setSentenceIndex((index) => (index + 1) % 3); setTranscript(''); setStatus('') }}>Next phrase <ArrowRight size={13} /></button></section><aside className="trainer-aside"><div className="panel-card trainer-about"><span className="trainer-about-icon"><Headphones size={19} /></span><p className="eyebrow">HOW IT WORKS</p><h2>Practice, your way.</h2><ol><li><span>01</span>Listen to a short local phrase.</li><li><span>02</span>Record with your device microphone.</li><li><span>03</span>Review the transcript and save a session.</li></ol><p className="privacy-note"><LockKeyhole size={13} /> Audio isn’t uploaded or stored. Only the transcript you save is kept with your account.</p></div><div className="panel-card trainer-tip"><span className="eyebrow">A FRIENDLY REMINDER</span><p>Accents are not a score. Aim for clarity and confidence—not sounding like someone else.</p></div></aside></div></div>
}

type ChatMessage = { role: 'user' | 'assistant'; content: string }

export function ConversationPanel({ countryOrder, level }: { countryOrder: number; level: string }) {
  const country = COUNTRIES[countryOrder] ?? COUNTRIES[0]
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }) }, [messages, sending])

  async function sendMessage() {
    const text = input.trim()
    if (!text || sending) return
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: text }]
    setMessages(nextMessages); setInput(''); setError(''); setSending(true)
    try {
      const response = await fetch('/api/conversation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ countryOrder, level, messages: nextMessages }) })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || 'The conversation is temporarily unavailable.')
      setMessages([...nextMessages, { role: 'assistant', content: payload.reply }])
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The conversation is temporarily unavailable.')
    } finally { setSending(false) }
  }

  return <div className="page-stack"><div className="welcome-row"><div><p className="eyebrow">CONVERSATION PRACTICE</p><h1>Let&apos;s talk it through.</h1><p className="muted">A patient AI practice partner, shaped by your chosen destination.</p></div><span className="conversation-badge"><Sparkles size={14} /> AI PRACTICE PARTNER</span></div><section className="conversation-layout"><aside className="panel-card conversation-context"><div className={`conversation-avatar country-${country.color}`}><MessageCircle size={21} /></div><p className="eyebrow">TODAY&apos;S SETTING</p><h2>{country.name}</h2><p>{country.description}</p><span className="conversation-accent"><AudioLines size={14} /> {country.accent}</span><div className="conversation-suggestions"><span className="eyebrow">TRY A TOPIC</span>{['Ordering something to eat', 'Asking for directions', 'Meeting someone new'].map((topic) => <button key={topic} onClick={() => setInput(topic)}>{topic}<ArrowUpRight size={13} /></button>)}</div><small className="ai-disclosure">AI-generated language practice. Responses may not always be accurate.</small></aside><section className="panel-card conversation-main"><div className="conversation-title"><span className="local-status" /><span><strong>Practice partner</strong><small>English · {country.accent}</small></span><span className="conversation-level">{level}</span></div><div className="conversation-messages" ref={scrollRef} aria-live="polite">{messages.length === 0 ? <div className="conversation-welcome"><span className="conversation-welcome-icon"><MessageCircle size={23} /></span><p className="eyebrow">A LOW-PRESSURE SPACE TO PRACTICE</p><h2>Hi there. What would you like to talk about?</h2><p>I&apos;ll keep the conversation friendly and offer a gentle correction when it helps.</p></div> : messages.map((message, index) => <div key={`${index}-${message.role}`} className={`chat-line chat-${message.role}`}><span className="chat-speaker">{message.role === 'assistant' ? 'PRACTICE PARTNER' : 'YOU'}</span><p>{message.content}</p></div>)}{sending && <div className="chat-line chat-assistant"><span className="chat-speaker">PRACTICE PARTNER</span><p className="typing-dots"><i /><i /><i /></p></div>}</div>{error && <p className="chat-error" role="alert">{error}</p>}<div className="chat-composer"><label className="sr-only" htmlFor="conversation-input">Type your message in English</label><textarea id="conversation-input" rows={1} value={input} maxLength={1200} placeholder="Type a message in English…" onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) { event.preventDefault(); void sendMessage() } }} /><button className="send-button" aria-label="Send message" disabled={!input.trim() || sending} onClick={sendMessage}><Send size={16} /></button><span className="composer-hint">Enter to send · Shift + Enter for a new line</span></div></section></section></div>
}

export function AnalyticsPanel({ activities, attempts, voiceSessions }: { activities: Activity[]; attempts: { score: number; passed: boolean; country_order: number; created_at: string }[]; voiceSessions: { country_order: number; created_at: string; duration_seconds: number }[] }) {
  const totalPractice = activities.length + voiceSessions.length
  const averageScore = attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + Number(attempt.score), 0) / attempts.length) : null
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => { const date = new Date(); date.setDate(date.getDate() - (6 - index)); const key = date.toLocaleDateString('en-CA'); const count = activities.filter((item) => new Date(item.created_at).toLocaleDateString('en-CA') === key).length + voiceSessions.filter((item) => new Date(item.created_at).toLocaleDateString('en-CA') === key).length; return { label: date.toLocaleDateString(undefined, { weekday: 'short' }), count } }), [activities, voiceSessions])
  const max = Math.max(1, ...days.map((day) => day.count))
  return <div className="page-stack"><div className="welcome-row"><div><p className="eyebrow">YOUR LEARNING JOURNAL</p><h1>Progress, at a glance.</h1><p className="muted">A little data about the work you&apos;ve actually done.</p></div></div><div className="stat-grid analytics-stats"><StatCard icon={<Sparkles size={17} />} label="Practice events" value={String(totalPractice)} detail="Saved to your account" tone="cyan" /><StatCard icon={<BadgeCheck size={17} />} label="Assessments" value={String(attempts.length)} detail="Completed checkpoints" tone="violet" /><StatCard icon={<ArrowUpRight size={17} />} label="Average score" value={averageScore === null ? '—' : `${averageScore}%`} detail="Across your assessments" tone="mint" /><StatCard icon={<Mic size={17} />} label="Speaking sessions" value={String(voiceSessions.length)} detail="Transcripts you saved" tone="orange" /></div><div className="analytics-grid"><section className="panel-card chart-panel"><div className="section-heading"><div><p className="eyebrow">LAST SEVEN DAYS</p><h2>Your practice rhythm</h2></div><span className="chart-legend"><i /> saved practice</span></div><div className="bar-chart" role="img" aria-label="Saved practice events during the last seven days">{days.map((day) => <div className="bar-column" key={day.label}><span className="bar-count">{day.count || ''}</span><div className="bar-track"><i style={{ height: `${day.count ? Math.max(8, day.count / max * 100) : 2}%` }} /></div><small>{day.label}</small></div>)}</div>{!totalPractice && <p className="chart-empty">Your first completed practice will appear here.</p>}</section><section className="panel-card skill-breakdown"><div className="section-heading"><div><p className="eyebrow">CHECKPOINT HISTORY</p><h2>Assessment scores</h2></div></div>{attempts.length ? <div className="attempt-list">{attempts.slice(0, 5).map((attempt, index) => <div className="attempt-row" key={`${attempt.country_order}-${attempt.created_at}-${index}`}><span className={`destination-dot dot-${COUNTRIES[attempt.country_order]?.color ?? 'cyan'}`} /><span><strong>{COUNTRIES[attempt.country_order]?.name ?? 'Journey'} checkpoint</strong><small>{new Date(attempt.created_at).toLocaleDateString()}</small></span><strong className="attempt-score">{Math.round(attempt.score)}%</strong><span className={`attempt-status ${attempt.passed ? 'attempt-passed' : ''}`}>{attempt.passed ? 'Passed' : 'Retry'}</span></div>)}</div> : <div className="analytics-empty"><span className="empty-icon"><BadgeCheck size={18} /></span><strong>No assessments yet</strong><p>Checkpoint results will show here when you take one.</p></div>}</section></div><div className="data-note"><LockKeyhole size={14} /> Your progress is private to your account and saved securely.</div></div>
}

export function SettingsPanel({ profile, email, onSignOut }: { profile: Profile; email: string; onSignOut: () => void }) {
  return <div className="page-stack"><div className="welcome-row"><div><p className="eyebrow">YOUR CORNER OF THE WORLD</p><h1>Account & preferences.</h1><p className="muted">Your personal settings and learning preferences.</p></div></div><div className="settings-grid"><section className="panel-card settings-profile"><span className="settings-avatar">{profile.full_name?.slice(0, 1).toUpperCase() || 'T'}</span><p className="eyebrow">YOUR PROFILE</p><h2>{profile.full_name || 'TIME2TALK learner'}</h2><p>{email}</p><div className="settings-tags"><span>{profile.english_level || 'beginner'} level</span>{profile.learning_goals?.map((goal) => <span key={goal}>{goal}</span>)}</div><button className="button button-outline" onClick={onSignOut}>Sign out <ArrowRight size={14} /></button></section><section className="panel-card settings-note"><span className="settings-note-icon"><Settings2 size={18} /></span><p className="eyebrow">A NOTE ON ACCENTS</p><h2>Communication, not imitation.</h2><p>We teach listening strategies, regional expressions, and cultural context. Accents vary by speaker and region; no single voice represents an entire place.</p><div className="privacy-note"><LockKeyhole size={13} /> Your profile and learning history are scoped to your signed-in account.</div></section></div></div>
}
