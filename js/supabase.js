const SUPABASE_URL = 'https://qssdlpxcdbeoonungbhf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFzc2RscHhjZGJlb29udW5nYmhmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3MTU1NDcsImV4cCI6MjA4MTI5MTU0N30.wGuN53SNkGKURzbYXGpSXVJv2gQb4HTCNXqiEltc_6s';

window.supabase = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
