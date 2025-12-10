import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fogcqszzlzkyjhejrejj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZvZ2Nxc3p6bHpreWpoZWpyZWpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzNDExMzUsImV4cCI6MjA4MDkxNzEzNX0.TFD8K10I6N1fbDSb9Kfm6idilvoT4-3ZvIEI_sKb7Qw';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);