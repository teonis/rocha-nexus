import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xavebvwglhscfqrrsnjy.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhhdmVidndnbGhzY2ZxcnJzbmp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcxMzgyMDcsImV4cCI6MjA4MjcxNDIwN30.sqd-4zLD0lmfjGSVbLx0qYuZLiqSjWzrS_vLPc8AkJ0';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
