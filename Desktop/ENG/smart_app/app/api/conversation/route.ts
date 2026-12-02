import { generateText } from 'ai'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const destinations = [
  { name: 'New York', accent: 'General American English', character: 'a friendly university student from New York' },
  { name: 'London', accent: 'Standard Southern British English', character: 'a welcoming London university student' },
  { name: 'Sydney', accent: 'General Australian English', character: 'a warm local travel guide from Sydney' },
]

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please sign in to use the conversation partner.' }, { status: 401 })

  try {
    const body = await request.json()
    const countryOrder = Number(body.countryOrder)
    const level = String(body.level ?? 'beginner')
    const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : []
    if (!Number.isInteger(countryOrder) || countryOrder < 0 || countryOrder > 2) {
      return NextResponse.json({ error: 'Choose a valid destination.' }, { status: 400 })
    }
    if (!messages.length || messages.some((message: { role?: string; content?: string }) =>
      !['user', 'assistant'].includes(message.role ?? '') ||
      typeof message.content !== 'string' || message.content.length > 1200,
    )) {
      return NextResponse.json({ error: 'Messages must be short text turns.' }, { status: 400 })
    }

    const { count, error: rateLimitError } = await supabase
      .from('conversation_history')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', new Date(Date.now() - 60_000).toISOString())
    if (rateLimitError) throw rateLimitError
    if ((count ?? 0) >= 18) {
      return NextResponse.json({ error: 'You’ve reached the short-term practice limit. Please wait a minute and try again.' }, { status: 429 })
    }

    const destination = destinations[countryOrder]
    const transcript = messages.map((message: { role: 'user' | 'assistant'; content: string }) => ({
      role: message.role,
      content: message.content,
    }))
    const result = await generateText({
      model: 'openai/gpt-5.5',
      system: `You are an encouraging English conversation tutor role-playing as ${destination.character}. Use vocabulary and phrasing associated with ${destination.accent}, but never claim to reproduce a verified regional voice in text. Keep the exchange educational and respectful. Student level: ${level}. Keep replies concise (2-4 sentences), ask one natural follow-up question, gently correct one important grammar or word-choice issue when present, and briefly explain unfamiliar regional expressions. Do not invent cultural facts or stereotype people. Respond in English.`,
      messages: transcript,
      maxOutputTokens: 240,
      temperature: 0.7,
    })

    const reply = result.text.trim()
    await supabase.from('conversation_history').insert([
      ...messages.slice(-1).map((message: { role: 'user' | 'assistant'; content: string }) => ({
        user_id: user.id,
        country_order: countryOrder,
        role: message.role,
        content: message.content,
      })),
      { user_id: user.id, country_order: countryOrder, role: 'assistant', content: reply },
    ])
    return NextResponse.json({ reply })
  } catch {
    return NextResponse.json({
      error: 'The AI conversation service is unavailable right now. Your practice has not been recorded as an AI response.',
      unavailable: true,
    }, { status: 503 })
  }
}
