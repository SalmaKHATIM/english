'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function updatePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    const { error: updateError } = await createClient().auth.updateUser({ password })
    setLoading(false)
    if (updateError) setError('This reset link may have expired. Request a new password reset email.')
    else setMessage('Your password has been updated. You can sign in with your new password.')
  }

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <Link className="brand" href="/">TIME<span>2</span>TALK <i>AI</i></Link>
        <p className="eyebrow">ACCOUNT SECURITY</p>
        <h1>Choose a new password</h1>
        <p className="muted">Set a new password to get back to your journey.</p>
        <form onSubmit={updatePassword} className="auth-form">
          <label htmlFor="new-password">New password</label>
          <input id="new-password" type="password" minLength={8} autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="form-success" role="status">{message}</p>}
          <button className="button button-primary button-full" disabled={loading || Boolean(message)}>{loading ? 'Updating…' : 'Update password'}</button>
        </form>
        <Link className="text-link" href="/">Back to TIME2TALK</Link>
      </section>
    </main>
  )
}
