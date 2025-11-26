import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { generateSecretSantaAssignments } from '@/lib/assignment'
import { sendSecretSantaEmail } from '@/lib/email'

export async function GET(request: NextRequest) {
  try {
    // Optional: Add authorization check
    // const authHeader = request.headers.get('authorization')
    // if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Find events that are due for assignment
    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('*')
      .eq('is_assigned', false)
      .lte('assignment_date', today.toISOString())

    if (eventsError) {
      console.error('Error fetching events:', eventsError)
      return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 })
    }

    if (!events || events.length === 0) {
      return NextResponse.json({ message: 'No events to process' })
    }

    const results = []

    for (const event of events) {
      try {
        // Get participants for this event
        const { data: participants, error: participantsError } = await supabase
          .from('participants')
          .select('*')
          .eq('event_id', event.id)

        if (participantsError || !participants || participants.length < 3) {
          results.push({
            eventId: event.id,
            success: false,
            error: 'Not enough participants (minimum 3 required)',
          })
          continue
        }

        // Generate assignments
        const assignments = generateSecretSantaAssignments(participants)

        // Store assignments in database
        const assignmentRecords = Array.from(assignments.entries()).map(([giverId, receiverId]) => ({
          event_id: event.id,
          giver_id: giverId,
          receiver_id: receiverId,
        }))

        const { error: insertError } = await supabase
          .from('assignments')
          .insert(assignmentRecords)

        if (insertError) {
          results.push({
            eventId: event.id,
            success: false,
            error: 'Failed to save assignments',
          })
          continue
        }

        // Send emails
        const emailPromises = Array.from(assignments.entries()).map(([giverId, receiverId]) => {
          const giver = participants.find(p => p.id === giverId)
          const receiver = participants.find(p => p.id === receiverId)

          if (!giver || !receiver) return Promise.resolve({ success: false })

          return sendSecretSantaEmail({
            giverName: giver.name,
            giverEmail: giver.email,
            receiverName: receiver.name,
            eventName: event.name,
          })
        })

        await Promise.all(emailPromises)

        // Mark event as assigned
        await supabase
          .from('events')
          .update({ is_assigned: true })
          .eq('id', event.id)

        results.push({
          eventId: event.id,
          eventName: event.name,
          success: true,
          participantCount: participants.length,
        })
      } catch (error) {
        console.error(`Error processing event ${event.id}:`, error)
        results.push({
          eventId: event.id,
          success: false,
          error: String(error),
        })
      }
    }

    return NextResponse.json({
      message: 'Processing complete',
      results,
    })
  } catch (error) {
    console.error('Cron job error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
