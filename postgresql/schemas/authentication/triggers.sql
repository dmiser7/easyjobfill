--
-- Authentication schema triggers
-- -------------------------------------------------------

-- 
-- Process before update on main authentication tables operations.
-- 
CREATE OR REPLACE FUNCTION process_before_update_on_main_authentication_table_operations()
RETURNS TRIGGER AS $$
BEGIN
  NEW.created_at = now_utc();
  RETURN NEW;
END;
$$ LANGUAGE PLPGSQL;

