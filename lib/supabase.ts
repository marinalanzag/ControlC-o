import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vtktssqrifqzybpghovl.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0a3Rzc3FyaWZxenlicGdob3ZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg4MTg5NjEsImV4cCI6MjA4NDM5NDk2MX0.wKRmsyPc_U2vr_8iovH5pyV99qOyiIZJ_N3NjiSyajQ' 
export const supabase = createClient(supabaseUrl, supabaseAnonKey)  