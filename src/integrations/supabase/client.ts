import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://tajypssfgwacocqbgleb.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRhanlwc3NmZ3dhY29jcWJnbGViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MzczMjMsImV4cCI6MjA4NjIxMzMyM30.QkC6YnJhAwQRPIewxWHessF7np5xDYSn5GzcWWkIkIs";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
