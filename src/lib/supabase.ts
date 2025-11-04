import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://zrjmoltwqvctbjqglepi.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpyam1vbHR3cXZjdGJqcWdsZXBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyMjg4NjEsImV4cCI6MjA3NzgwNDg2MX0.7wNUQYdwLw0mVI27JJQC0PqrtRbu4eEJvfgR7unlMiI";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Google OAuth configuration
export const GOOGLE_CLIENT_ID = '415879627350-mshq7m3ugc4c5r7r0d1l3v9n5b0o9vhp.apps.googleusercontent.com';
export const GOOGLE_REDIRECT_URI = window.location.origin + '/auth/callback';
export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/gmail.labels',
  'https://www.googleapis.com/auth/gmail.readonly'
].join(' ');
