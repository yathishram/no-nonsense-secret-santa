import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { generateSecretSantaAssignments } from '@/lib/assignment'
import { sendSecretSantaEmail } from '@/lib/email'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params

    // Get the authenticated user
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabase.auth.getUser(token)

    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify the event belongs to this user
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .eq('admin_id', user.id)
      .single()

    if (eventError || !event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 })
    }

    if (event.is_assigned) {
      return NextResponse.json({ error: 'Event already assigned' }, { status: 400 })
    }

    // Get participants
    const { data: participants, error: participantsError } = await supabase
      .from('participants')
      .select('*')
      .eq('event_id', eventId)

    if (participantsError || !participants || participants.length < 3) {
      return NextResponse.json(
        { error: 'Not enough participants (minimum 3 required)' },
        { status: 400 }
      )
    }

    // Generate assignments
    const assignments = generateSecretSantaAssignments(participants)

    // Store assignments
    const assignmentRecords = Array.from(assignments.entries()).map(([giverId, receiverId]) => ({
      event_id: eventId,
      giver_id: giverId,
      receiver_id: receiverId,
    }))

    const { error: insertError } = await supabase
      .from('assignments')
      .insert(assignmentRecords)

    if (insertError) {
      return NextResponse.json({ error: 'Failed to save assignments' }, { status: 500 })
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
      .eq('id', eventId)

    return NextResponse.json({
      success: true,
      message: 'Assignments created and emails sent!',
      participantCount: participants.length,
    })
  } catch (error) {
    console.error('Error in manual assignment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
