-- Migration: where new users first came from (January 2027)
-- Used by the admin's recruiter funnel (sign-ups by source). Safe to run more than once.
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
GRANT SELECT, INSERT ON users.signup_attribution TO easyjobfill_public;
SELECT 'signup_attribution ready' AS status;
