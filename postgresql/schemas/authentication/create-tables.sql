--
-- Authentication schema
-- -------------------------------------------------------

CREATE SCHEMA authentication;

CREATE TABLE authentication.session_authentication_key (
  id serial PRIMARY KEY,
  authentication_key varchar DEFAULT NULL,
  created_at timestamptz DEFAULT now_utc(),
  hash_salt varchar DEFAULT NULL
);

CREATE TABLE authentication.user_admin_authentication_key (
  user_admin_id bigint PRIMARY KEY,
  authentication_key varchar,
  created_at timestamptz DEFAULT now_utc()
);

CREATE TABLE authentication.user_recruiter_authentication_key (
  user_recruiter_id bigint PRIMARY KEY,
  authentication_key varchar,
  created_at timestamptz DEFAULT now_utc()
);

CREATE TABLE authentication.user_employee_authentication_key (
  user_employee_id bigint PRIMARY KEY,
  authentication_key varchar,
  created_at timestamptz DEFAULT now_utc()
);

CREATE TABLE authentication.user_search_firm_authentication_key (
  user_search_firm_id bigint PRIMARY KEY,
  authentication_key varchar,
  created_at timestamptz DEFAULT now_utc()
);

\ir triggers.sql

  CREATE TRIGGER RS_authentication_TR_session_authentication_key_BU
BEFORE UPDATE ON authentication.session_authentication_key
FOR EACH ROW EXECUTE PROCEDURE
  process_before_update_on_main_authentication_table_operations();

  CREATE TRIGGER RS_authentication_TR_user_admin_authentication_key_BU
BEFORE UPDATE ON authentication.user_admin_authentication_key
FOR EACH ROW EXECUTE PROCEDURE
  process_before_update_on_main_authentication_table_operations();

  CREATE TRIGGER RS_authentication_TR_user_recruiter_authentication_key_BU
BEFORE UPDATE ON authentication.user_recruiter_authentication_key
FOR EACH ROW EXECUTE PROCEDURE
  process_before_update_on_main_authentication_table_operations();

  CREATE TRIGGER RS_authentication_TR_user_employee_authentication_key_BU
BEFORE UPDATE ON authentication.user_employee_authentication_key
FOR EACH ROW EXECUTE PROCEDURE
  process_before_update_on_main_authentication_table_operations();

  CREATE TRIGGER RS_authentication_TR_user_search_firm_authentication_key_BU
BEFORE UPDATE ON authentication.user_search_firm_authentication_key
FOR EACH ROW EXECUTE PROCEDURE
  process_before_update_on_main_authentication_table_operations();

