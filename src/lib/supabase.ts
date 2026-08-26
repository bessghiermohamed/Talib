import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jphrbljtbnjtdujeznso.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpwaHJibGp0Ym5qdGR1amV6bnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc2ODU2NzcsImV4cCI6MjEwMzI2MTY3N30.Chh4rM6vBITrv89PS_WjZX3e_o3UheQvvsiKnf630G0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
