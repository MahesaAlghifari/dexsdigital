-- 020_lead_notify_email.sql
-- Add lead_notify_email column to public.site_settings so Admin Settings controls
-- which email address receives forwarded lead notifications from notify-lead.

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS lead_notify_email text NOT NULL DEFAULT '';
