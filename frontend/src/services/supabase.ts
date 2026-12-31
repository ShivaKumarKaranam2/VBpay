import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Read from Expo environment variables - these must be set in your project
// EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
// EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key

// For development, fallback to placeholder values (replace with your actual Supabase project)
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://acaai-481906.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6ikpVC';

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  // Avoid suppressing console logs in development - helps with debugging auth flows
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },

  // Global fetch - use the standard fetch
  global: {
    fetch,
  },
});

// Type helper for common Supabase operations
type Supabase = SupabaseClient;

// Extend the client with commonly used methods/types if needed
export type { Supabase };