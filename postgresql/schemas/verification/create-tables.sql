--
-- Verification schema
-- -------------------------------------------------------
CREATE SCHEMA verification;

CREATE TABLE verification.low_level_security_phone_number_verification_code (
  country_code smallint DEFAULT NULL,
  phone_number varchar DEFAULT NULL,
  verification_code varchar NOT NULL,
  created_at timestamptz DEFAULT now_utc(),
  consecutive_verification_code_request_count smallint DEFAULT 0,
  consecutive_verification_code_request_count_period_start timestamptz
      DEFAULT NULL,
  PRIMARY KEY (country_code, phone_number)
);

CREATE TABLE verification.low_level_security_email_address_verification_code (
  email_address varchar PRIMARY KEY,
  verification_code varchar NOT NULL,
  created_at timestamptz DEFAULT now_utc(),
  consecutive_verification_code_request_count smallint DEFAULT 0,
  consecutive_verification_code_request_count_period_start timestamptz
      DEFAULT NULL
);

CREATE TABLE verification.email_address_verification_token (
  email_address varchar PRIMARY KEY,
  verification_token varchar NOT NULL,
  created_at timestamptz DEFAULT now_utc(),
  consecutive_verification_token_request_count smallint DEFAULT 0,
  consecutive_verification_token_request_count_period_start timestamptz
      DEFAULT NULL
);
CREATE INDEX email_address_verification_token_idx_verification_token
          ON verification.email_address_verification_token(verification_token);

CREATE TABLE verification.verification_code_requests (
  ip_address inet PRIMARY KEY,
  phone_number_verification_code_requested_at timestamptz DEFAULT NULL,
  email_address_verification_code_requested_at timestamptz DEFAULT NULL,
  consecutive_phone_number_verification_code_request_count smallint DEFAULT 0,
  consecutive_phone_number_verf_code_request_count_period_start timestamptz
      DEFAULT NULL,
  consecutive_email_address_verification_code_request_count smallint DEFAULT 0,
  consecutive_email_address_verf_code_request_count_period_start timestamptz
      DEFAULT NULL
);

CREATE TABLE verification.verification_token_requests (
  ip_address inet PRIMARY KEY,
  email_address_verification_token_requested_at timestamptz DEFAULT NULL,
  consecutive_email_address_verification_token_request_count smallint DEFAULT 0,
  consecutive_email_address_verf_token_reqs_count_perd_start timestamptz
      DEFAULT NULL
);

-- --- --- --- --- --- --- --- --- --- --- --- --- --- ---

-- \ir triggers.sql

--   CREATE TRIGGER before_update_on_low_level_security_phone_number_verf_code
-- BEFORE UPDATE ON verification.low_level_security_phone_number_verification_code
-- FOR EACH ROW EXECUTE PROCEDURE
--      process_before_update_on_verification_tables_operations();

--   CREATE TRIGGER before_update_on_low_level_security_email_address_verf_code
-- BEFORE UPDATE ON verification.low_level_security_email_address_verification_code
-- FOR EACH ROW EXECUTE PROCEDURE
--      process_before_update_on_verification_tables_operations();

--   CREATE TRIGGER before_update_on_email_address_verification_token
-- BEFORE UPDATE ON
--      verification.email_address_verification_token
-- FOR EACH ROW EXECUTE PROCEDURE
--      process_before_update_on_verification_tables_operations();
