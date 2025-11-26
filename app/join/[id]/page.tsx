'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useParams } from 'next/navigation'

type Event = {
  id: string
  name: string
  assignment_date: string
  is_assigned: boolean
}

export default function JoinEventPage() {
  const [event, setEvent] = useState<Event | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [eventLoading, setEventLoading] = useState(true)
  const [eventId, setEventId] = useState<string | null>(null)
  const params = useParams()

  useEffect(() => {
    if (params.id) {
      setEventId(params.id as string)
    }
  }, [params])

  useEffect(() => {
    if (eventId) {
      loadEvent()
    }
  }, [eventId])

  const loadEvent = async () => {
    if (!eventId) return

    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single()

    if (error || !data) {
      setError('Event not found')
      setEventLoading(false)
      return
    }

    if (data.is_assigned) {
      setError('This event has already been assigned. Registration is closed.')
      setEventLoading(false)
      return
    }

    setEvent(data)
    setEventLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!eventId) {
      setError('Invalid event ID')
      setLoading(false)
      return
    }

    const { error: insertError } = await supabase
      .from('participants')
      .insert({
        event_id: eventId,
        name,
        email,
      })

    if (insertError) {
      if (insertError.code === '23505') {
        setError('This email is already registered for this event')
      } else {
        setError(insertError.message)
      }
      setLoading(false)
    } else {
      setSuccess(true)
      setLoading(false)
    }
  }

  if (eventLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </main>
    )
  }

  if (error && !event) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <p className="text-6xl mb-4">😕</p>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Oops!</h1>
            <p className="text-gray-600">{error}</p>
          </div>
        </div>
      </main>
    )
  }

  if (success) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <p className="text-6xl mb-4">🎉</p>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">You're In!</h1>
            <p className="text-gray-600 mb-4">
              You've successfully joined <strong>{event?.name}</strong>
            </p>
            <p className="text-sm text-gray-500">
              You'll receive an email on {new Date(event!.assignment_date).toLocaleDateString()} with your Secret Santa assignment.
            </p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
          Join Secret Santa
        </h1>
        <p className="text-center text-gray-600 mb-2">
          {event?.name}
        </p>
        <p className="text-center text-sm text-gray-500 mb-8">
          Assignment Date: {new Date(event!.assignment_date).toLocaleDateString()}
        </p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Your Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Your Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="john@example.com"
            />
            <p className="text-xs text-gray-500 mt-1">
              We'll send your Secret Santa assignment to this email
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Joining...' : 'Join Event'}
          </button>
        </form>
      </div>
    </main>
  )
}
