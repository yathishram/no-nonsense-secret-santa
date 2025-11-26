-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Events table (one event per Secret Santa)
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  assignment_date TIMESTAMPTZ NOT NULL,
  is_assigned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Participants table
CREATE TABLE participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, email)
);

-- Assignments table (who gives to whom)
CREATE TABLE assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  giver_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, giver_id)
);

-- Enable Row Level Security
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;

-- Policies for events table
CREATE POLICY "Users can view their own events"
  ON events FOR SELECT
  USING (auth.uid() = admin_id);

CREATE POLICY "Users can create events"
  ON events FOR INSERT
  WITH CHECK (auth.uid() = admin_id);

CREATE POLICY "Users can update their own events"
  ON events FOR UPDATE
  USING (auth.uid() = admin_id);

-- Policies for participants table
CREATE POLICY "Anyone can view participants of an event they have access to"
  ON participants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM events WHERE events.id = participants.event_id
    )
  );

CREATE POLICY "Anyone can insert participants"
  ON participants FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Event admins can delete participants"
  ON participants FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM events
      WHERE events.id = participants.event_id
      AND events.admin_id = auth.uid()
    )
  );

-- Policies for assignments table
CREATE POLICY "Givers can view their own assignment"
  ON assignments FOR SELECT
  USING (giver_id IN (SELECT id FROM participants));

CREATE POLICY "Event admins can view all assignments"
  ON assignments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM events
      WHERE events.id = assignments.event_id
      AND events.admin_id = auth.uid()
    )
  );

CREATE POLICY "System can insert assignments"
  ON assignments FOR INSERT
  WITH CHECK (true);

-- Index for better performance
CREATE INDEX idx_participants_event_id ON participants(event_id);
CREATE INDEX idx_assignments_event_id ON assignments(event_id);
CREATE INDEX idx_events_admin_id ON events(admin_id);
CREATE INDEX idx_events_assignment_date ON events(assignment_date);
