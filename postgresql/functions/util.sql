--
-- Utility functions
-- -------------------------------------------------------

-- -------------------------------------------------------
--   Date/Time Util
-- -------------------------------------------------------
-- now_utc
--   Get the current UTC date and time in ISO-8601 format with microsecond
--   precision ("yyyy-MM-dd HH:mm:ss.SSS").
CREATE FUNCTION now_utc() RETURNS timestamp AS $$
  SELECT date_trunc('milliseconds', now() at time zone 'utc');
$$ LANGUAGE SQL;

