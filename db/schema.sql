-- Run this once in Supabase Dashboard -> SQL Editor

CREATE TABLE IF NOT EXISTS companies (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  domain TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hr_users (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  emp_id TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT DEFAULT 'HR Mediator',
  gender TEXT,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (company_id, emp_id)
);

CREATE TABLE IF NOT EXISTS job_briefs (
  id TEXT PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  hr_user_id INTEGER NOT NULL REFERENCES hr_users(id) ON DELETE CASCADE,
  role_title TEXT NOT NULL,
  company_name TEXT NOT NULL,
  company_domain TEXT NOT NULL,
  description TEXT NOT NULL,
  search_spec JSONB,
  candidates_json JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
