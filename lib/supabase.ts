import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      events: {
        Row: {
          id: string
          admin_id: string
          name: string
          assignment_date: string
          is_assigned: boolean
          created_at: string
        }
        Insert: {
          id?: string
          admin_id: string
          name: string
          assignment_date: string
          is_assigned?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          admin_id?: string
          name?: string
          assignment_date?: string
          is_assigned?: boolean
          created_at?: string
        }
      }
      participants: {
        Row: {
          id: string
          event_id: string
          name: string
          email: string
          created_at: string
        }
        Insert: {
          id?: string
          event_id: string
          name: string
          email: string
          created_at?: string
        }
        Update: {
          id?: string
          event_id?: string
          name?: string
          email?: string
          created_at?: string
        }
      }
      assignments: {
        Row: {
          id: string
          event_id: string
          giver_id: string
          receiver_id: string
          created_at: string
        }
        Insert: {
          id?: string
          event_id: string
          giver_id: string
          receiver_id: string
          created_at?: string
        }
        Update: {
          id?: string
          event_id?: string
          giver_id?: string
          receiver_id?: string
          created_at?: string
        }
      }
    }
  }
}
