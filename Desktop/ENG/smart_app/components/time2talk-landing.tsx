'use client'

import { ArrowRight, AudioLines, Globe2, Sparkles } from 'lucide-react'

type AuthMode = 'signin' | 'signup' | 'forgot'

export function Time2TalkLanding({ onAuth }: { onAuth: (mode: AuthMode) => void }) {
  return (
    <main className="landing-page">
      <header className="landing-header">
        <a className="brand" href="#top" aria-label="TIME2TALK AI home">TIME<span>2</span>TALK <i>AI</i></a>
        <nav aria-label="Main navigation" className="landing-links">
          <a href="#how-it-works">How it works</a>
          <a href="#destinations">Destinations</a>
        </nav>
        <div className="landing-actions">
          <button className="button button-quiet" onClick={() => onAuth('signin')}>Log in</button>
          <button className="button button-primary" onClick={() => onAuth('signup')}>Start learning <ArrowRight size={15} /></button>
        </div>
      </header>

      <section className="landing-hero" id="top">
        <div className="hero-art" role="img" aria-label="A glowing globe connects New York, London, and Sydney" />
        <div className="hero-vignette" />
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-pulse" /> YOUR WORLDWIDE ENGLISH ADVENTURE</p>
          <h1>Travel through cultures.<br /><span>Master every accent.</span></h1>
          <p className="hero-intro">Real conversations. Local expressions. A little more confidence with every stop.</p>
          <button className="button button-primary button-large" onClick={() => onAuth('signup')}>Begin your journey <ArrowRight size={17} /></button>
          <div className="hero-note"><span className="avatar-stack"><i>US</i><i>UK</i><i>AU</i></span><span>Three places to explore · Yours to discover</span></div>
        </div>
        <div className="hero-coordinate"><span>40°42&apos;46.2&quot;N</span><span>NEW YORK · USA</span></div>
        <div className="hero-scroll"><span /> Scroll to explore</div>
      </section>

      <section className="destination-strip" id="destinations" aria-label="Available journeys">
        <div className="destination-strip-label"><Globe2 size={15} /><span>THREE DISTINCT VOICES</span></div>
        <div className="destination-preview"><span className="destination-dot dot-us" /><span>01</span><strong>New York</strong><small>General American</small></div>
        <div className="destination-preview"><span className="destination-dot dot-uk" /><span>02</span><strong>London</strong><small>Southern British</small></div>
        <div className="destination-preview"><span className="destination-dot dot-au" /><span>03</span><strong>Sydney</strong><small>General Australian</small></div>
      </section>

      <section className="landing-method" id="how-it-works">
        <div className="method-heading"><p className="eyebrow">A BETTER WAY TO FIND YOUR VOICE</p><h2>Learn by being there.</h2><p>Short, lively practice designed around the moments where language actually happens.</p></div>
        <div className="method-grid">
          <article className="method-card"><span className="method-icon"><Globe2 size={20} /></span><span className="method-index">01 / EXPLORE</span><h3>Go somewhere new</h3><p>Follow a guided journey through everyday places, local phrases, and cultural context.</p></article>
          <article className="method-card"><span className="method-icon"><AudioLines size={20} /></span><span className="method-index">02 / PRACTICE</span><h3>Say it out loud</h3><p>Listen to a phrase, record your response, and see a transcript from your browser.</p></article>
          <article className="method-card"><span className="method-icon"><Sparkles size={20} /></span><span className="method-index">03 / CONNECT</span><h3>Keep it conversational</h3><p>Practice a natural back-and-forth with a patient, AI-powered local conversation partner.</p></article>
        </div>
        <div className="landing-footer"><a className="brand" href="#top">TIME<span>2</span>TALK <i>AI</i></a><span>Curiosity sounds good on everyone.</span><button className="text-link" onClick={() => onAuth('signup')}>Start for free <ArrowRight size={14} /></button></div>
      </section>
    </main>
  )
}
