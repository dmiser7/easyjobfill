-- Migration: Starter plan + editable candidate statuses (December 2026)
--
-- 1. Adds the 'starter' subscription type.
-- 2. Stores candidate status as text instead of a fixed list, so the admin can add statuses
--    from the dashboard. Existing values are kept exactly as they are.
--
-- Safe to run more than once. Run as the postgres user against easyjobfill_main.

-- 1. Starter plan
ALTER TYPE subscription_type ADD VALUE IF NOT EXISTS 'starter' BEFORE 'basic';

-- 2. Candidate status as text
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'candidates' AND table_name = 'candidate'
      AND column_name = 'status' AND udt_name = 'candidate_status'
  ) THEN
    ALTER TABLE candidates.candidate ALTER COLUMN status DROP DEFAULT;
    ALTER TABLE candidates.candidate ALTER COLUMN status TYPE varchar USING status::text;
    ALTER TABLE candidates.candidate ALTER COLUMN status SET DEFAULT 'in_review';
  END IF;
END
$$;

-- Check
SELECT enum_range(NULL::subscription_type) AS subscription_types;
SELECT data_type FROM information_schema.columns
 WHERE table_schema = 'candidates' AND table_name = 'candidate' AND column_name = 'status';
SELECT status, count(*) FROM candidates.candidate GROUP BY status ORDER BY 2 DESC;
