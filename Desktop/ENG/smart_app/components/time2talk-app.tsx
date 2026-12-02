'use client'

import { useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import {
  AudioLines, ChartNoAxesColumnIncreasing, ChevronRight, Compass, Globe2,
  House, LogOut, MessageCircle, Mic, Settings, Sparkles,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Time2TalkLanding } from '@/components/time2talk-landing'
import {
  AnalyticsPanel, COUNTRIES, ConversationPanel, DashboardPanel, FinalAssessmentPanel,
  JourneysPanel, MissionPanel, SettingsPanel, TrainerPanel,
  type Activity, type FinalQuestion, type Mission, type Profile, type Progress,
} from '@/components/time2talk-content'

type AuthMode = 'signin' | 'signup' | 'forgot'
type PageName = 'dashboard' | 'journeys' | 'missions' | 'assessment' | 'trainer' | 'conversation' | 'analytics' | 'settings'
type User = { id: string; email?: string }
type GameData = {
  profile: Profile
  progress: Progress
  missions: Mission[]
  questions: FinalQuestion[]
  activities: Activity[]
  attempts: { score: number; passed: boolean; country_order: number; created_at: string }[]
  voiceSessions: { country_order: number; created_at: string; duration_seconds: number }[]
}

const navigation: { id: PageName; label: string; icon: typeof House }[] = [
  { id: 'dashboard', label: 'Overview', icon: House },
  { id: 'journeys', label: 'Journeys', icon: Compass },
  { id: 'trainer', label: 'Accent trainer', icon: Mic },
  { id: 'conversation', label: 'Conversation', icon: MessageCircle },
  { id: 'analytics', label: 'Your progress', icon: ChartNoAxesColumnIncreasing },
]

const emptyProgress: Progress = { active_country: 0, completed_missions: [], completed_journeys: [], xp: 0, streak_days: 0 }
const emptyProfile: Profile = { full_name: '', english_level: 'beginner', learning_goals: [] }

async function loadGameData(userId: string): Promise<GameData> {
  const supabase = createClient()
  const [profileResult, progressResult, missionsResult, questionsResult, activitiesResult, attemptsResult, voiceResult] = await Promise.all([
    supabase.from('profiles').select('full_name,english_level,learning_goals').eq('id', userId).maybeSingle(),
    supabase.from('game_progress').select('active_country,completed_missions,completed_journeys,xp,streak_days').eq('user_id', userId).maybeSingle(),
    supabase.from('curriculum_missions').select('mission_id,country_order,position,title,category,scenario,prompt,options,accent_note,xp').order('country_order').order('position'),
    supabase.from('journey_assessment_questions').select('question_id,country_order,skill,prompt,options').order('country_order').order('question_id'),
    supabase.from('activity_events').select('id,event_type,skill,score,created_at,country_order').eq('user_id', userId).order('created_at', { ascending: false }).limit(60),
    supabase.from('quiz_attempts').select('score,passed,country_order,created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(20),
    supabase.from('voice_practice_sessions').select('country_order,created_at,duration_seconds').eq('user_id', userId).order('created_at', { ascending: false }).limit(60),
  ])
  const error = [profileResult.error, progressResult.error, missionsResult.error, questionsResult.error, activitiesResult.error, attemptsResult.error, voiceResult.error].find(Boolean)
  if (error) throw new Error(error.message)
  return {
    profile: profileResult.data ?? emptyProfile,
    progress: progressResult.data ?? emptyProgress,
    missions: (missionsResult.data ?? []) as Mission[],
    questions: (questionsResult.data ?? []) as FinalQuestion[],
    activities: (activitiesResult.data ?? []) as Activity[],
    attempts: attemptsResult.data ?? [],
    voiceSessions: voiceResult.data ?? [],
  }
}

export default function Time2TalkApp() {
  const [supabase] = useState(() => createClient())
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)
  const [authMessage, setAuthMessage] = useState('')
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [page, setPage] = useState<PageName>('dashboard')
  const [selectedCountry, setSelectedCountry] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const { data, error, isLoading, mutate } = useSWR<GameData>(user?.id ?? null, loadGameData, { revalidateOnFocus: false })
  const progress = data?.progress ?? emptyProgress
  const selected = Math.min(selectedCountry, COUNTRIES.length - 1)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ? { id: session.user.id, email: session.user.email } : null)
      setAuthReady(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? { id: session.user.id, email: session.user.email } : null)
      setAuthReady(true)
      if (session) { setAuthMode(null); setAuthError(''); setAuthMessage('') }
    })
    return () => subscription.unsubscribe()
  }, [supabase])

  useEffect(() => {
    if (user) setSelectedCountry((current) => Math.min(current, progress.active_country))
  }, [user, progress.active_country])

  const activeCountry = useMemo(() => COUNTRIES[progress.active_country] ?? COUNTRIES[0], [progress.active_country])

  function openAuth(mode: AuthMode) {
    setAuthMode(mode); setAuthMessage(''); setAuthError('')
  }

  async function submitAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    setAuthBusy(true); setAuthMessage(''); setAuthError('')
    try {
      if (authMode === 'forgot') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback?next=/reset-password` })
        if (resetError) throw resetError
        setAuthMessage('If an account exists for this address, a password reset link is on its way.')
      } else if (authMode === 'signup') {
        const fullName = String(form.get('full_name') ?? '').trim()
        const englishLevel = String(form.get('english_level') ?? 'beginner')
        const goals = form.getAll('goals').map(String).filter((goal) => ['travel', 'work', 'study', 'confidence'].includes(goal))
        const { data: signupData, error: signupError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName, english_level: englishLevel, learning_goals: goals }, emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback?next=/` },
        })
        if (signupError) {
          const message = signupError.message.toLowerCase()
          if (message.includes('password') || message.includes('rate limit') || message.includes('not authorized') || message.includes('email not confirmed')) throw signupError
          throw new Error('We couldn’t create your account with those details. Please check them and try again.')
        }
        if (signupData.session) setAuthMode(null)
        else setAuthMessage('Check your inbox to confirm your email and start your journey.')
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
        if (signInError) {
          if (signInError.message.toLowerCase().includes('not confirmed')) throw signInError
          throw new Error('Invalid email or password.')
        }
      }
    } catch (cause) {
      setAuthError(cause instanceof Error ? cause.message : 'Something went wrong. Please try again.')
    } finally { setAuthBusy(false) }
  }

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null); setPage('dashboard'); setMenuOpen(false)
  }

  function navigate(nextPage: string) {
    setPage(nextPage as PageName)
    if (nextPage === 'missions') setSelectedCountry(progress.active_country)
    setMenuOpen(false)
  }

  async function submitMission(missionId: string, answer: string) {
    const { data: result, error: submitError } = await supabase.rpc('submit_time2talk_mission', { p_mission_id: missionId, p_answer: answer })
    if (submitError) throw submitError
    if (result?.correct) await mutate()
    return result as { correct: boolean; explanation: string; already_completed?: boolean }
  }

  async function submitAssessment(answers: { question_id: string; answer: string }[]) {
    const { data: result, error: submitError } = await supabase.rpc('finish_time2talk_journey', { p_country_order: selected, p_answers: answers })
    if (submitError) throw submitError
    await mutate()
    return result as { passed: boolean; score: number }
  }

  async function saveVoiceSession(countryOrder: number, sentence: string, transcript: string, duration: number) {
    if (!user) throw new Error('Sign in to save your session.')
    const { error: saveError } = await supabase.from('voice_practice_sessions').insert({
      user_id: user.id, country_order: countryOrder, sentence, transcript, duration_seconds: duration,
    })
    if (saveError) throw saveError
    await mutate()
  }

  if (!authReady) return <main className="app-loading"><span className="loading-mark">T<span>2</span></span><span className="loading-line" /></main>
  if (!user) return <>
    <Time2TalkLanding onAuth={openAuth} />
    {authMode && <div className="auth-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthMode(null) }}><section className="auth-card auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close icon-button" onClick={() => setAuthMode(null)} aria-label="Close sign in"><ChevronRight size={17} /></button><a className="brand auth-brand" href="#top">TIME<span>2</span>TALK <i>AI</i></a><p className="eyebrow">{authMode === 'signup' ? 'YOUR NEXT ADVENTURE' : authMode === 'forgot' ? 'ACCOUNT RECOVERY' : 'WELCOME BACK'}</p><h2 id="auth-title">{authMode === 'signup' ? 'Start your journey.' : authMode === 'forgot' ? 'Reset your password.' : 'Pick up where you left off.'}</h2><p className="muted auth-subtitle">{authMode === 'signup' ? 'Create an account to save your progress.' : authMode === 'forgot' ? 'We’ll email you a secure reset link.' : 'Your next conversation is waiting.'}</p><form className="auth-form" onSubmit={submitAuth}>
      {authMode === 'signup' && <><label htmlFor="full-name">Your name</label><input id="full-name" name="full_name" autoComplete="name" required maxLength={80} placeholder="Alex Morgan" /><label htmlFor="english-level">English level</label><select id="english-level" name="english_level" defaultValue="beginner"><option value="beginner">Getting started</option><option value="intermediate">Finding my flow</option><option value="advanced">Ready to refine</option></select><fieldset className="goal-fieldset"><legend>What would you like to practice?</legend><div className="goal-options">{[['travel','Travel'],['work','Work'],['study','Study'],['confidence','Confidence']].map(([value, label]) => <label key={value}><input type="checkbox" name="goals" value={value} /><span>{label}</span></label>)}</div></fieldset></>}
      <label htmlFor="auth-email">Email address</label><input id="auth-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      {authMode !== 'forgot' && <><label htmlFor="auth-password">Password</label><input id="auth-password" name="password" type="password" autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required placeholder="At least 8 characters" /></>}
      {authError && <p className="form-error" role="alert">{authError}</p>}{authMessage && <p className="form-success" role="status">{authMessage}</p>}
      <button className="button button-primary button-full" disabled={authBusy}>{authBusy ? 'One moment…' : authMode === 'signup' ? 'Create free account' : authMode === 'forgot' ? 'Send reset link' : 'Log in'} {!authBusy && <ChevronRight size={15} />}</button>
    </form><div className="auth-switch">{authMode === 'signup' ? <>Already have an account? <button onClick={() => openAuth('signin')}>Log in</button></> : authMode === 'forgot' ? <button onClick={() => openAuth('signin')}>Back to log in</button> : <><button onClick={() => openAuth('forgot')}>Forgot password?</button><span>New here? <button onClick={() => openAuth('signup')}>Create an account</button></span></>}</div><p className="auth-legal">By continuing, you agree to use TIME2TALK as a learning tool. Your progress is private to your account.</p></section></div>}
  </>

  if (isLoading || !data) return <main className="app-loading"><span className="loading-mark">T<span>2</span></span><span className="loading-line" />{error && <p className="load-error">We couldn’t load your saved progress. <button onClick={() => void mutate()}>Try again</button></p>}</main>
  const currentCountry = COUNTRIES[selected] ?? activeCountry

  return <div className="app-shell">
    <aside className={`app-sidebar ${menuOpen ? 'sidebar-open' : ''}`}><a className="brand sidebar-brand" href="#top" aria-label="TIME2TALK dashboard">TIME<span>2</span>TALK <i>AI</i></a><div className="sidebar-profile"><span className="profile-avatar">{data.profile.full_name?.slice(0, 1).toUpperCase() || 'T'}</span><span><strong>{data.profile.full_name || 'Traveler'}</strong><small>{data.profile.english_level} learner</small></span><ChevronRight size={15} /></div><nav className="sidebar-nav" aria-label="Learning navigation"><span className="sidebar-section-label">YOUR SPACE</span>{navigation.map((item) => { const Icon = item.icon; return <button key={item.id} className={`nav-link ${page === item.id ? 'nav-link-active' : ''}`} onClick={() => navigate(item.id)}><Icon size={17} /><span>{item.label}</span>{page === item.id && <i />}</button> })}<span className="sidebar-section-label journey-nav-label">YOUR JOURNEYS</span>{COUNTRIES.map((place) => { const unlocked = place.order <= progress.active_country; const complete = progress.completed_journeys.includes(place.order); return <button className={`nav-journey ${selected === place.order && ['missions', 'assessment'].includes(page) ? 'nav-journey-active' : ''} ${!unlocked ? 'nav-journey-locked' : ''}`} key={place.order} disabled={!unlocked} onClick={() => { setSelectedCountry(place.order); setPage('missions'); setMenuOpen(false) }}><span className={`destination-dot dot-${place.color}`} /><span>{place.name}</span>{complete ? <span className="journey-check"><Sparkles size={12} /></span> : !unlocked ? <span className="journey-lock">• • •</span> : <ChevronRight size={13} />}</button>})}</nav><div className="sidebar-bottom"><div className="sidebar-xp"><span><Sparkles size={14} /> Your experience</span><strong>{progress.xp.toLocaleString()} XP</strong><div className="progress-track"><i style={{ width: `${Math.min(100, progress.xp % 1000 / 10)}%` }} /></div></div><button className={`nav-link ${page === 'settings' ? 'nav-link-active' : ''}`} onClick={() => navigate('settings')}><Settings size={17} /><span>Account settings</span></button><button className="nav-link signout-link" onClick={signOut}><LogOut size={17} /><span>Sign out</span></button></div></aside>
    <div className="app-main"><header className="app-topbar"><button className="mobile-menu icon-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen((value) => !value)}><span /><span /></button><div className="topbar-breadcrumb"><Globe2 size={14} /><span>TIME2TALK</span><ChevronRight size={13} /><strong>{navigation.find((item) => item.id === page)?.label ?? (page === 'assessment' ? 'Final assessment' : 'Learning path')}</strong></div><div className="topbar-right"><span className="topbar-streak"><span className="status-pulse" />{progress.streak_days ? `${progress.streak_days} day streak` : 'Ready when you are'}</span><button className="topbar-avatar" aria-label="Open account settings" onClick={() => navigate('settings')}>{data.profile.full_name?.slice(0, 1).toUpperCase() || 'T'}</button></div></header><main className="app-content" id="main-content">{error && <div className="inline-error" role="alert">We couldn’t refresh your progress. <button onClick={() => void mutate()}>Retry</button></div>}
      {page === 'dashboard' && <DashboardPanel profile={data.profile} progress={progress} activities={data.activities} missions={data.missions} onNavigate={navigate} onContinue={() => { setSelectedCountry(progress.active_country); setPage('missions') }} />}
      {page === 'journeys' && <JourneysPanel progress={progress} missions={data.missions} onChoose={setSelectedCountry} onOpenMissions={() => setPage('missions')} />}
      {page === 'missions' && <MissionPanel countryOrder={selected} missions={data.missions} progress={progress} onSubmit={submitMission} onOpenAssessment={() => setPage('assessment')} />}
      {page === 'assessment' && <FinalAssessmentPanel countryOrder={selected} questions={data.questions.filter((question) => question.country_order === selected)} onSubmit={submitAssessment} onBack={() => setPage('missions')} />}
      {page === 'trainer' && <TrainerPanel countryOrder={selected} onSave={saveVoiceSession} />}
      {page === 'conversation' && <ConversationPanel countryOrder={selected} level={data.profile.english_level} />}
      {page === 'analytics' && <AnalyticsPanel activities={data.activities} attempts={data.attempts} voiceSessions={data.voiceSessions} />}
      {page === 'settings' && <SettingsPanel profile={data.profile} email={user.email ?? ''} onSignOut={signOut} />}
    </main><footer className="app-footer"><span>TIME2TALK AI</span><span>Practice a little. Go a long way.</span><span><span className="footer-dot" /> YOUR PROGRESS IS PRIVATE</span></footer></div>
  </div>
}
