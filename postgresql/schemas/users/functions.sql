-- 
-- File:
--   functions.sql
-- 
-- Description:
--   The users schema functions SQL file
-- 

-- -------------------------------------------------------
--   User Management
-- -------------------------------------------------------

CREATE OR REPLACE FUNCTION generate_password_hash(password varchar)
RETURNS text AS $$
BEGIN
    RETURN crypt(password, gen_salt('bf', 6));
END;
$$ LANGUAGE PLPGSQL;

CREATE OR REPLACE FUNCTION update_user_employee_password(user_id integer, password varchar)
RETURNS void AS $$
BEGIN
    UPDATE users.user_recruiter SET passw_hash = crypt(password, gen_salt('bf', 6));
END;
$$ LANGUAGE PLPGSQL;

CREATE OR REPLACE FUNCTION does_user_employee_name_exist(_user_name varchar)
RETURNS boolean AS $$
BEGIN
    PERFORM id FROM users.user_recruiter WHERE name = _user_name;
    IF FOUND THEN
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE PLPGSQL;

-- -------------------------------------------------------
--   User Inqueries
-- -------------------------------------------------------

CREATE OR REPLACE FUNCTION check_user_employee_login(_user_name text, _passw text)
RETURNS boolean AS $$
BEGIN
    PERFORM * FROM users.user_recruiter WHERE name = _user_name
    AND passw_hash = crypt(_passw, users.user_recruiter.passw_hash);
    IF FOUND THEN
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE PLPGSQL;

CREATE OR REPLACE FUNCTION log_in_user_admin_by_name(_name text, _passw text)
RETURNS SETOF users.user_admin AS $$
BEGIN
    RETURN QUERY SELECT * FROM users.user_admin WHERE name = _name
            AND passw_hash = crypt(_passw, users.user_admin.passw_hash);
END;
$$ LANGUAGE PLPGSQL;

CREATE OR REPLACE FUNCTION log_in_user_recruiter_by_name(_name text, _passw text)
RETURNS SETOF users.user_recruiter AS $$
BEGIN
    RETURN QUERY SELECT * FROM users.user_recruiter WHERE name = _name
            AND passw_hash = crypt(_passw, users.user_recruiter.passw_hash);
END;
$$ LANGUAGE PLPGSQL;

CREATE OR REPLACE FUNCTION log_in_user_recruiter_by_email_address(_email_address text, _passw text)
RETURNS SETOF users.user_recruiter AS $$
BEGIN
    RETURN QUERY SELECT * FROM users.user_recruiter WHERE email_address = _email_address
    AND passw_hash = crypt(_passw, users.user_recruiter.passw_hash);
END;
$$ LANGUAGE PLPGSQL;

CREATE OR REPLACE FUNCTION log_in_user_employee_by_name(_name text, _passw text)
RETURNS SETOF users.user_employee AS $$
BEGIN
    RETURN QUERY SELECT * FROM users.user_employee WHERE name = _name
            AND passw_hash = crypt(_passw, users.user_employee.passw_hash);
END;
$$ LANGUAGE PLPGSQL;

CREATE OR REPLACE FUNCTION log_in_user_employee_by_email_address(_email_address text, _passw text)
RETURNS SETOF users.user_employee AS $$
BEGIN
    RETURN QUERY SELECT * FROM users.user_employee WHERE email_address = _email_address
    AND passw_hash = crypt(_passw, users.user_employee.passw_hash);
END;
$$ LANGUAGE PLPGSQL;

CREATE OR REPLACE FUNCTION log_in_user_search_firm_by_name(_name text, _passw text)
RETURNS SETOF users.user_search_firm AS $$
BEGIN
    RETURN QUERY SELECT * FROM users.user_search_firm WHERE name = _name
            AND passw_hash = crypt(_passw, users.user_search_firm.passw_hash);
END;
$$ LANGUAGE PLPGSQL;

CREATE OR REPLACE FUNCTION log_in_user_search_firm_by_email_address(_email_address text, _passw text)
RETURNS SETOF users.user_search_firm AS $$
BEGIN
    RETURN QUERY SELECT * FROM users.user_search_firm WHERE email_address = _email_address
    AND passw_hash = crypt(_passw, users.user_search_firm.passw_hash);
END;
$$ LANGUAGE PLPGSQL;
