'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

type Event = {
  id: string
  name: string
  assignment_date: string
  is_assigned: boolean
}

type Participant = {
  id: string
  name: string
  email: string
}

export default function EventDetailPage() {
  const [event, setEvent] = useState<Event | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(true)
  const [assigning, setAssigning] = useState(false)
  const [eventId, setEventId] = useState<string | null>(null)
  const router = useRouter()
  const params = useParams()

  useEffect(() => {
    if (params.id) {
      setEventId(params.id as string)
    }
  }, [params])

  useEffect(() => {
    if (eventId) {
      loadEventData()
    }
  }, [eventId])

  const loadEventData = async () => {
    if (!eventId) return

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      router.push('/auth/login')
      return
    }

    const { data: eventData } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .eq('admin_id', user.id)
      .single()

    if (!eventData) {
      router.push('/dashboard')
      return
    }

    setEvent(eventData)

    const { data: participantsData } = await supabase
      .from('participants')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: true })

    if (participantsData) {
      setParticipants(participantsData)
    }

    setLoading(false)
  }

  const copyLink = () => {
    if (!eventId) return
    const link = `${process.env.NEXT_PUBLIC_APP_URL}/join/${eventId}`
    navigator.clipboard.writeText(link)
    alert('Link copied to clipboard!')
  }

  const deleteParticipant = async (participantId: string) => {
    if (!confirm('Are you sure you want to remove this participant?')) return

    const { error } = await supabase
      .from('participants')
      .delete()
      .eq('id', participantId)

    if (!error) {
      setParticipants(participants.filter(p => p.id !== participantId))
    }
  }

  const triggerAssignment = async () => {
    if (!eventId) return
    if (!confirm('This will create random assignments and send emails to all participants. Continue?')) {
      return
    }

    setAssigning(true)

    try {
      const { data: { session } } = await supabase.auth.getSession()

      const response = await fetch(`/api/events/${eventId}/assign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        alert('Assignments created and emails sent successfully!')
        loadEventData()
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      alert('Failed to trigger assignment. Please try again.')
    } finally {
      setAssigning(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </main>
    )
  }

  if (!event || !eventId) return null

  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL}/join/${eventId}`

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/dashboard"
          className="text-green-600 hover:text-green-700 font-semibold mb-6 inline-block"
        >
          ← Back to Dashboard
        </Link>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{event.name}</h1>
              <p className="text-gray-600 mt-1">
                Assignment Date: {new Date(event.assignment_date).toLocaleDateString()}
              </p>
            </div>
            {event.is_assigned ? (
              <span className="bg-green-100 text-green-800 text-sm font-semibold px-4 py-2 rounded-full">
                ✓ Assigned
              </span>
            ) : (
              <span className="bg-yellow-100 text-yellow-800 text-sm font-semibold px-4 py-2 rounded-full">
                Pending
              </span>
            )}
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Share this link with participants:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={shareUrl}
                readOnly
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-white"
              />
              <button
                onClick={copyLink}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg transition"
              >
                Copy
              </button>
            </div>
          </div>

          {!event.is_assigned && participants.length >= 3 && (
            <button
              onClick={triggerAssignment}
              disabled={assigning}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50"
            >
              {assigning ? 'Assigning...' : '🎅 Assign Secret Santas Now'}
            </button>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Participants ({participants.length})
          </h2>

          {participants.length === 0 ? (
            <p className="text-gray-600 text-center py-8">
              No participants yet. Share the link above to get started!
            </p>
          ) : (
            <div className="space-y-3">
              {participants.map((participant) => (
                <div
                  key={participant.id}
                  className="flex justify-between items-center border border-gray-200 rounded-lg p-4"
                >
                  <div>
                    <p className="font-semibold text-gray-800">{participant.name}</p>
                    <p className="text-sm text-gray-600">{participant.email}</p>
                  </div>
                  {!event.is_assigned && (
                    <button
                      onClick={() => deleteParticipant(participant.id)}
                      className="text-red-600 hover:text-red-700 font-semibold"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {participants.length < 3 && !event.is_assigned && (
            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                You need at least 3 participants for Secret Santa assignments.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
