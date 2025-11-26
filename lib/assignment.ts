type Participant = {
  id: string
  name: string
  email: string
}

export function generateSecretSantaAssignments(participants: Participant[]): Map<string, string> {
  if (participants.length < 3) {
    throw new Error('Need at least 3 participants for Secret Santa')
  }

  const assignments = new Map<string, string>()
  const givers = [...participants]
  const receivers = [...participants]

  // Fisher-Yates shuffle
  for (let i = receivers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[receivers[i], receivers[j]] = [receivers[j], receivers[i]]
  }

  // Ensure no one gets themselves
  let isValid = false
  let attempts = 0
  const maxAttempts = 100

  while (!isValid && attempts < maxAttempts) {
    isValid = true
    attempts++

    for (let i = 0; i < givers.length; i++) {
      if (givers[i].id === receivers[i].id) {
        // Swap with next person (circular)
        const nextIndex = (i + 1) % receivers.length
        ;[receivers[i], receivers[nextIndex]] = [receivers[nextIndex], receivers[i]]
        isValid = false
      }
    }
  }

  if (!isValid) {
    // Fallback: simple rotation
    for (let i = 0; i < givers.length; i++) {
      const receiverIndex = (i + 1) % receivers.length
      assignments.set(givers[i].id, receivers[receiverIndex].id)
    }
  } else {
    for (let i = 0; i < givers.length; i++) {
      assignments.set(givers[i].id, receivers[i].id)
    }
  }

  return assignments
}
