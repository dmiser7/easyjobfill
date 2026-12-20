--
-- Verification schema triggers
-- -------------------------------------------------------

-- 
-- Process before update on verification tables operations.
-- 
CREATE OR REPLACE FUNCTION
    process_before_update_on_verification_tables_operations()
RETURNS TRIGGER AS $$
BEGIN
  NEW.created_at = now_utc();
  RETURN NEW;
END;
$$ LANGUAGE PLPGSQL;

