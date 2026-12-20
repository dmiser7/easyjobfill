--
-- User schema triggers
-- -------------------------------------------------------

-- 
-- Process after insert on user_admin operations.
-- 
CREATE OR REPLACE FUNCTION process_after_insert_on_user_admin_operations()
RETURNS TRIGGER AS
$$
BEGIN
    INSERT INTO users.user_admin_log (user_id) VALUES (NEW.id);
    RETURN NEW;
END;
$$
LANGUAGE PLPGSQL;

-- 
-- Process after insert on user_recruiter operations.
-- 
CREATE OR REPLACE FUNCTION process_after_insert_on_user_recruiter_operations()
RETURNS TRIGGER AS
$$
BEGIN
    INSERT INTO users.user_recruiter_log (user_id) VALUES (NEW.id);
    RETURN NEW;
END;
$$
LANGUAGE PLPGSQL;

-- 
-- Process after insert on user_employee operations.
-- 
CREATE OR REPLACE FUNCTION process_after_insert_on_user_employee_operations()
RETURNS TRIGGER AS
$$
DECLARE
    table_base_name TEXT;
BEGIN
    --table_base_name := split_part(TG_TABLE_NAME, '.', 2); -- after the "." (2nd element from split of ".")
    INSERT INTO users.user_employee_log (user_id) VALUES (NEW.id);
    RETURN NEW;
END;
$$
LANGUAGE PLPGSQL;

-- 
-- Process after insert on user_search_firm operations.
-- 
CREATE OR REPLACE FUNCTION process_after_insert_on_user_search_firm_operations()
RETURNS TRIGGER AS
$$
DECLARE
    table_base_name TEXT;
BEGIN
    INSERT INTO users.user_search_firm_log (user_id) VALUES (NEW.id);
    RETURN NEW;
END;
$$
LANGUAGE PLPGSQL;

-- 
-- Process before delete on user_admin operations.
-- 
CREATE OR REPLACE FUNCTION process_before_delete_on_user_admin_operations()
RETURNS TRIGGER AS
$$
BEGIN
    DELETE FROM users.user_admin_log WHERE user_id = OLD.id;
    DELETE FROM authentication.user_admin_authentication_key WHERE user_admin_id = OLD.id;
    RETURN OLD;
END;
$$
LANGUAGE PLPGSQL;

-- 
-- Process before delete on user_recruiter operations.
-- 
CREATE OR REPLACE FUNCTION process_before_delete_on_user_recruiter_operations()
RETURNS TRIGGER AS
$$
BEGIN
    DELETE FROM users.user_recruiter_log WHERE user_id = OLD.id;
    DELETE FROM users.user_recruiter_subscription WHERE user_id = OLD.id;
    DELETE FROM authentication.user_recruiter_authentication_key WHERE user_recruiter_id = OLD.id;
    RETURN OLD;
END;
$$
LANGUAGE PLPGSQL;

-- 
-- Process before delete on user_employee operations.
-- 
CREATE OR REPLACE FUNCTION process_before_delete_on_user_employee_operations()
RETURNS TRIGGER AS
$$
BEGIN
    DELETE FROM users.user_employee_log WHERE user_id = OLD.id;
    --DELETE FROM users.user_employee_product_purchase WHERE user_id = OLD.id;
    DELETE FROM authentication.user_employee_authentication_key WHERE user_employee_id = OLD.id;
    RETURN OLD;
END;
$$
LANGUAGE PLPGSQL;

-- 
-- Process before delete on user_search_firm operations.
-- 
CREATE OR REPLACE FUNCTION process_before_delete_on_user_search_firm_operations()
RETURNS TRIGGER AS
$$
BEGIN
    DELETE FROM users.user_search_firm_log WHERE user_id = OLD.id;
    DELETE FROM authentication.user_search_firm_authentication_key WHERE user_search_firm_id = OLD.id;
    RETURN OLD;
END;
$$
LANGUAGE PLPGSQL;
