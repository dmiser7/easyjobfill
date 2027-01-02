--
-- Users schema
-- -------------------------------------------------------

CREATE SCHEMA users;

-- Note: Almost all of these tables are inherited, so records are not added to
--       them directly.

-- user_account_type might not be used in this SQL file, but it is used in others.
CREATE TYPE user_account_type AS ENUM ('admin', 'recruiter', 'employee', 'search_firm');
CREATE TYPE subscription_type AS ENUM ('free', 'starter', 'basic', 'semi_pro', 'pro');
CREATE TYPE subscription_payment_method AS ENUM ('credit_card', 'paypal');
CREATE TYPE subscription_payment_frequency AS ENUM ('weekly', 'bi_weekly', 'monthly', 'yearly');

CREATE TABLE users.user_base (
    id bigint PRIMARY KEY,
    name varchar DEFAULT NULL,
    passw_hash varchar DEFAULT NULL,
    email_address varchar DEFAULT NULL UNIQUE,
    country_code smallint DEFAULT NULL,
    phone_number varchar DEFAULT NULL,
    first_name varchar DEFAULT NULL,
    last_name varchar DEFAULT NULL,
    birth_date timestamptz DEFAULT NULL,
    is_verified boolean DEFAULT false,
    created_at timestamptz DEFAULT now_utc(),
    deleted_at timestamptz DEFAULT NULL,
    UNIQUE (country_code, phone_number)
);
-- Note: column passw_hash cannot use the NOT NULL constraint as it must be set
--       using UPDATE rather than INSERT.

CREATE TABLE users.user_admin (
    id bigint PRIMARY KEY
) INHERITS (users.user_base);

CREATE TABLE users.user_recruiter (
    id bigint PRIMARY KEY,
    assigned_company_ids int[] DEFAULT array[]::int[]
) INHERITS (users.user_base);

CREATE TABLE users.user_employee (
    id bigint PRIMARY KEY
) INHERITS (users.user_base);

CREATE TABLE users.user_search_firm (
    id bigint PRIMARY KEY
) INHERITS (users.user_base);

CREATE TABLE users.user_log_base (
    user_id bigint PRIMARY KEY,
    logged_in_at timestamptz DEFAULT NULL,
    logged_out_at timestamptz DEFAULT NULL,
    expo_push_notifications_token varchar DEFAULT NULL
);

CREATE TABLE users.user_admin_log (
    user_id bigint PRIMARY KEY
) INHERITS (users.user_log_base);

CREATE TABLE users.user_recruiter_log (
    user_id bigint PRIMARY KEY
) INHERITS (users.user_log_base);

CREATE TABLE users.user_employee_log (
    user_id bigint PRIMARY KEY,
    created_job_at timestamptz DEFAULT NULL
) INHERITS (users.user_log_base);

CREATE TABLE users.user_search_firm_log (
    user_id bigint PRIMARY KEY,
    created_job_at timestamptz DEFAULT NULL
) INHERITS (users.user_log_base);

CREATE TABLE users.user_recruiter_favorites (
    user_id bigint PRIMARY KEY,
    favorite_job_ids bigint[] DEFAULT array[]::bigint[]
);

CREATE TABLE users.user_employee_favorites (
    user_id bigint PRIMARY KEY,
    favorite_job_ids bigint[] DEFAULT array[]::bigint[]
);

CREATE TABLE users.user_search_firm_favorites (
    user_id bigint PRIMARY KEY,
    favorite_job_ids bigint[] DEFAULT array[]::bigint[]
);

CREATE TABLE users.user_recruiter_subscription (
    user_recruiter_id bigint PRIMARY KEY REFERENCES users.user_recruiter(id),
    type subscription_type NOT NULL,
    payment_method subscription_payment_method NOT NULL,
    payment_frequency subscription_payment_frequency NOT NULL,
    amount_paid numeric(8, 4) NOT NULL, -- 8 total digits; rounded to the 4th decimal place (4 decimal places)
    credit_card_last_four_digits int DEFAULT NULL,
    paypal_account_id varchar DEFAULT NULL,
    stripe_customer_id varchar DEFAULT NULL,
    stripe_subscription_id varchar DEFAULT NULL,
    created_at timestamptz DEFAULT now_utc(),
    automatic_renewal_canceled_at timestamptz DEFAULT NULL,
    last_payment_failed_at timestamptz DEFAULT NULL
);

-- --- --- --- --- --- --- --- --- --- --- --- --- --- ---

  CREATE TRIGGER RS_users_TR_user_admin_BI
BEFORE INSERT ON users.user_admin
FOR EACH ROW EXECUTE PROCEDURE create_schema_user_tables_decimal_uuid('{"users"}', 9);

  CREATE TRIGGER RS_users_TR_user_recruiter_BI
BEFORE INSERT ON users.user_recruiter
FOR EACH ROW EXECUTE PROCEDURE create_schema_user_tables_decimal_uuid('{"users"}', 9);

  CREATE TRIGGER RS_users_TR_user_employee_BI
BEFORE INSERT ON users.user_employee
FOR EACH ROW EXECUTE PROCEDURE create_schema_user_tables_decimal_uuid('{"users"}', 9);

  CREATE TRIGGER RS_users_TR_user_search_firm_BI
BEFORE INSERT ON users.user_search_firm
FOR EACH ROW EXECUTE PROCEDURE create_schema_user_tables_decimal_uuid('{"users"}', 9);

\ir triggers.sql

 CREATE TRIGGER RS_users_TR_user_admin_AI
AFTER INSERT ON users.user_admin
FOR EACH ROW EXECUTE PROCEDURE process_after_insert_on_user_admin_operations();

 CREATE TRIGGER RS_users_TR_user_recruiter_AI
AFTER INSERT ON users.user_recruiter
FOR EACH ROW EXECUTE PROCEDURE process_after_insert_on_user_recruiter_operations();

 CREATE TRIGGER RS_users_TR_user_employee_AI
AFTER INSERT ON users.user_employee
FOR EACH ROW EXECUTE PROCEDURE process_after_insert_on_user_employee_operations();

 CREATE TRIGGER RS_users_TR_user_search_firm_AI
AFTER INSERT ON users.user_search_firm
FOR EACH ROW EXECUTE PROCEDURE process_after_insert_on_user_search_firm_operations();

  CREATE TRIGGER RS_users_TR_user_admin_BD
BEFORE DELETE ON users.user_admin
FOR EACH ROW EXECUTE PROCEDURE process_before_delete_on_user_admin_operations();

  CREATE TRIGGER RS_users_TR_user_recruiter_BD
BEFORE DELETE ON users.user_recruiter
FOR EACH ROW EXECUTE PROCEDURE process_before_delete_on_user_recruiter_operations();

  CREATE TRIGGER RS_users_TR_user_employee_BD
BEFORE DELETE ON users.user_employee
FOR EACH ROW EXECUTE PROCEDURE process_before_delete_on_user_employee_operations();

  CREATE TRIGGER RS_users_TR_user_search_firm_BD
BEFORE DELETE ON users.user_search_firm
FOR EACH ROW EXECUTE PROCEDURE process_before_delete_on_user_search_firm_operations();

\ir functions.sql

-- Where a new user first came from (see postgresql/migrations/2027-01-signup-attribution.sql)
CREATE TABLE IF NOT EXISTS users.signup_attribution (
    user_id bigint NOT NULL,
    account_type varchar(20) NOT NULL,
    source varchar(120),
    campaign varchar(120),
    landing_path varchar(300),
    referrer varchar(300),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, account_type)
);
