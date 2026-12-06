-- ============================================================================
-- InsureLeague — Preferred callback date chosen on the contact / consultation form
-- Run this in the Supabase SQL editor after 0002_reviews.sql.
-- Nullable so requests received before this change stay valid.
-- ============================================================================

alter table public.callback_requests
  add column if not exists callback_date date;
