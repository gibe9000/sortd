import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://zrjmoltwqvctbjqglepi.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpyam1vbHR3cXZjdGJqcWdsZXBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyMjg4NjEsImV4cCI6MjA3NzgwNDg2MX0.7wNUQYdwLw0mVI27JJQC0PqrtRbu4eEJvfgR7unlMiI";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Google OAuth configuration
export const GOOGLE_CLIENT_ID = '4615993279551-gabe8rjq23g5vvfmuacaanjp78j88chb.apps.googleusercontent.com';
export const GOOGLE_REDIRECT_URI ='/auhttps://zrjmoltwqvctbjqglepi.supabase.co/auth/v1/callbackth/callback';
export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/gmail.labels',
  'https://www.googleapis.com/auth/gmail.readonly'
].join(' ');
