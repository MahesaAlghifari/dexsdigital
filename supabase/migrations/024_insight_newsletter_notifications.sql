-- 024_insight_newsletter_notifications.sql
-- Separate Contact vs Newsletter leads cleanly and track Insight newsletter dispatch.

ALTER TABLE public.insights
  ADD COLUMN IF NOT EXISTS newsletter_sent_at timestamptz;

ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS lead_source text NOT NULL DEFAULT 'contact',
  ADD COLUMN IF NOT EXISTS unsubscribed_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'leads_lead_source_check'
  ) THEN
    ALTER TABLE public.leads
      ADD CONSTRAINT leads_lead_source_check CHECK (lead_source IN ('contact', 'newsletter'));
  END IF;
END $$;

UPDATE public.leads
SET lead_source = 'newsletter'
WHERE service = 'Digital Brief'
   OR company = 'Newsletter Subscription';

CREATE OR REPLACE FUNCTION public.infer_lead_source()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.service = 'Digital Brief' OR NEW.company = 'Newsletter Subscription' THEN
    NEW.lead_source := 'newsletter';
  ELSIF NEW.lead_source IS NULL OR trim(NEW.lead_source) = '' THEN
    NEW.lead_source := 'contact';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_leads_infer_source
  BEFORE INSERT OR UPDATE ON public.leads
  FOR EACH ROW
  EXECUTE FUNCTION public.infer_lead_source();

CREATE INDEX IF NOT EXISTS idx_leads_lead_source_status
  ON public.leads (lead_source, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_insights_newsletter_sent
  ON public.insights (status, newsletter_sent_at);
