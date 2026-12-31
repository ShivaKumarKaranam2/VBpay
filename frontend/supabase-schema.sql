-- 🗄️ VBpay Supabase Schema
-- Run these SQL commands in your Supabase Dashboard → SQL Editor

-- 1. Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. app_state table - stores onboarding status and persona per user
CREATE TABLE IF NOT EXISTS app_state (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  onboarding_complete BOOLEAN DEFAULT FALSE,
  persona TEXT DEFAULT 'neutral',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable row-level security
ALTER TABLE app_state ENABLE ROW LEVEL SECURITY;

-- Policy: users can only read/write their own app_state
CREATE POLICY "Users can manage own app_state" ON app_state
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. transactions table - stores all UPI transactions
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  idempotency_key TEXT UNIQUE NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  merchant TEXT NOT NULL,
  category TEXT DEFAULT 'Other',
  confirmation_state TEXT DEFAULT 'pending',
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Policy: users can only read/write their own transactions
CREATE POLICY "Users can manage own transactions" ON transactions
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4. merchant_memory table - stores merchant visit counts and categories
CREATE TABLE IF NOT EXISTS merchant_memory (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  merchant_upi_id TEXT NOT NULL,
  repeat_visit_count INTEGER DEFAULT 0,
  category TEXT DEFAULT 'Other',
  last_visited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE merchant_memory ENABLE ROW LEVEL SECURITY;

-- Policy: users can only read/write their own merchant_memory
CREATE POLICY "Users can manage own merchant_memory" ON merchant_memory
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 5. profiles table - optional extended user profile data
CREATE TABLE IF NOT EXISTS profiles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  display_name TEXT,
  photo_url TEXT,
  theme_preference TEXT DEFAULT 'light',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: users can only read/write their own profiles
CREATE POLICY "Users can manage own profiles" ON profiles
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_timestamp ON transactions(timestamp DESC);
CREATE INDEX idx_merchant_memory_user_id ON merchant_memory(user_id);
CREATE INDEX idx_merchant_memory_upi ON merchant_memory(merchant_upi_id);

-- Comment: These tables replace the AsyncStorage-based storage
-- Update your state management to use Supabase RPC or direct API calls