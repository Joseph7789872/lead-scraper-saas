-- ============================================================================
-- LeadFlow — switch to Apollo.io + multi-provider sequencer/AI
-- Run this in the Supabase SQL editor after 0001_init.sql.
-- ============================================================================

-- Add new config columns.
alter table public.user_config
  add column if not exists apollo_key text,
  add column if not exists smartlead_key text,
  add column if not exists ai_provider text not null default 'anthropic',
  add column if not exists sequencer_provider text not null default 'instantly';

-- Remove the columns for the retired Apify + Anymailfinder integrations.
alter table public.user_config
  drop column if exists apify_key,
  drop column if exists anymailfinder_key;
