--
-- App functions
-- -------------------------------------------------------

CREATE OR REPLACE FUNCTION process_after_insert_on_user_operations()
RETURNS TRIGGER AS
$$
DECLARE
    table_base_name TEXT;
BEGIN
    table_base_name := split_part(TG_TABLE_NAME, '_co_', 1); -- before "_co_" (2nd element from split of ".")
    RETURN NEW;
END;
$$
LANGUAGE PLPGSQL;

CREATE OR REPLACE FUNCTION process_before_delete_on_user_operations()
RETURNS TRIGGER AS
$$
DECLARE
    table_base_name TEXT;
BEGIN
    table_base_name := split_part(TG_TABLE_NAME, '_co_', 1); -- before "_co_" (2nd element from split of ".")
    --DELETE FROM users.user_employee_product_purchase WHERE user_id = OLD.id;
    --DELETE FROM authentication.user_authentication_key WHERE user_id = OLD.id;
    RETURN OLD;
END;
$$
LANGUAGE PLPGSQL;

-- Create all the tables necessary for a company.
CREATE OR REPLACE FUNCTION create_tables_for_company(company_name VARCHAR)
RETURNS boolean AS
$$
DECLARE
    -- For the company name, we're going to remove all characters that are not [a-z].
    -- Note: The names of PostgreSQL objects (like tables) are case insensitive, and
    --       therefore we won't capitalize any of them.
    company_name_formatted text DEFAULT lower(company_name);
    --schema_and_table_names text ARRAY DEFAULT ARRAY[
    --    'users.user_recruiter_co_' || company_name_formatted
    --];
    schema_name text;
    table_base_name text;
    _table_name text;
BEGIN
    company_name_formatted := regexp_replace(company_name_formatted, '[^a-z_]', '', 'g');
    company_name_formatted := regexp_replace(company_name_formatted, '[_]{2,}', '_', 'g');

    schema_name := 'users';
    table_base_name := 'user_recruiter';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    IF EXISTS(SELECT * FROM information_schema.tables WHERE table_schema = schema_name
              AND table_name = _table_name) THEN
        RETURN FALSE;
    END IF;
    EXECUTE 'CREATE TABLE ' || schema_name || '.' || _table_name || ' () INHERITS (' || schema_name || '.' || table_base_name || ');';
    EXECUTE 'ALTER TABLE ' || schema_name || '.' || _table_name || ' ADD PRIMARY KEY (id);';
    EXECUTE 'CREATE TRIGGER RS_' || schema_name || '_TR_' || _table_name || '_BI BEFORE INSERT ON ' || schema_name || '.' || _table_name ||
            ' FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid(''{"' || schema_name || '"}'', ''' || _table_name || ''', 9);';
    EXECUTE 'CREATE TRIGGER RS_' || schema_name || '_TR_' || _table_name || '_AI AFTER INSERT ON ' || schema_name || '.' || _table_name ||
            ' FOR EACH ROW EXECUTE PROCEDURE process_after_insert_on_user_operations();';
    EXECUTE 'CREATE TRIGGER RS_' || schema_name || '_TR_' || _table_name || '_BD BEFORE DELETE ON ' || schema_name || '.' || _table_name ||
            ' FOR EACH ROW EXECUTE PROCEDURE process_before_delete_on_user_operations();';
    table_base_name := 'user_employee';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'CREATE TABLE ' || schema_name || '.' || _table_name || ' () INHERITS (' || schema_name || '.' || table_base_name || ');';
    EXECUTE 'ALTER TABLE ' || schema_name || '.' || _table_name || ' ADD PRIMARY KEY (id);';
    EXECUTE 'CREATE TRIGGER RS_' || schema_name || '_TR_' || _table_name || '_BI BEFORE INSERT ON ' || schema_name || '.' || _table_name ||
            ' FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid(''{"' || schema_name || '"}'', ''' || _table_name || ''', 9);';
    EXECUTE 'CREATE TRIGGER RS_' || schema_name || '_TR_' || _table_name || '_AI AFTER INSERT ON ' || schema_name || '.' || _table_name ||
            ' FOR EACH ROW EXECUTE PROCEDURE process_after_insert_on_user_operations();';
    EXECUTE 'CREATE TRIGGER RS_' || schema_name || '_TR_' || _table_name || '_BD BEFORE DELETE ON ' || schema_name || '.' || _table_name ||
            ' FOR EACH ROW EXECUTE PROCEDURE process_before_delete_on_user_operations();';
    table_base_name := 'user_log_recruiter';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'CREATE TABLE ' || schema_name || '.' || _table_name || ' () INHERITS (' || schema_name || '.' || table_base_name || ');';
    EXECUTE 'ALTER TABLE ' || schema_name || '.' || _table_name || ' ADD PRIMARY KEY (user_id);';
    table_base_name := 'user_log_employee';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'CREATE TABLE ' || schema_name || '.' || _table_name || ' () INHERITS (' || schema_name || '.' || table_base_name || ');';
    EXECUTE 'ALTER TABLE ' || schema_name || '.' || _table_name || ' ADD PRIMARY KEY (user_id);';
    table_base_name := 'user_employee_product_purchase';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'CREATE TABLE ' || schema_name || '.' || _table_name || ' () INHERITS (' || schema_name || '.' || table_base_name || ');';
    EXECUTE 'ALTER TABLE ' || schema_name || '.' || _table_name || ' ADD PRIMARY KEY (id);';
    EXECUTE 'ALTER TABLE ' || schema_name || '.' || _table_name || ' ADD COLUMN user_id bigint REFERENCES users.user_employee_co_' || company_name_formatted || '(id) NOT NULL;';
    EXECUTE 'CREATE TRIGGER RS_' || schema_name || '_TR_' || _table_name || '_BI BEFORE INSERT ON ' || schema_name || '.' || _table_name ||
            ' FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid(''{"' || schema_name || '"}'', ''' || _table_name || ''', 8);';

    schema_name := 'jobs';
    table_base_name := 'job';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'CREATE TABLE ' || schema_name || '.' || _table_name || ' () INHERITS (' || schema_name || '.' || table_base_name || ');';
    EXECUTE 'ALTER TABLE ' || schema_name || '.' || _table_name || ' ADD PRIMARY KEY (id);';
    EXECUTE 'ALTER TABLE ' || schema_name || '.' || _table_name || ' ADD COLUMN creator_user_employee_id bigint REFERENCES users.user_employee_co_' || company_name_formatted || '(id) NOT NULL;';
    EXECUTE 'CREATE INDEX ' || _table_name || '_idx_creator_user_employee_id ON ' || schema_name || '.' || _table_name || '(creator_user_employee_id);';
    EXECUTE 'CREATE TRIGGER RS_' || schema_name || '_TR_' || _table_name || '_BI BEFORE INSERT ON ' || schema_name || '.' || _table_name ||
            ' FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid(''{"' || schema_name || '"}'', ''' || _table_name || ''', 10);';

    schema_name := 'candidates';
    table_base_name := 'candidate';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'CREATE TABLE ' || schema_name || '.' || _table_name || ' () INHERITS (' || schema_name || '.' || table_base_name || ');';
    EXECUTE 'ALTER TABLE ' || schema_name || '.' || _table_name || ' ADD PRIMARY KEY (id);';
    EXECUTE 'CREATE INDEX ' || _table_name || '_idx_email_address ON ' || schema_name || '.' || _table_name || '(email_address);';
    EXECUTE 'CREATE INDEX ' || _table_name || '_idx_submitted_to_job_company_ids ON ' || schema_name || '.' || _table_name || ' USING gin(submitted_to_job_company_ids);';
    EXECUTE 'CREATE INDEX ' || _table_name || '_idx_submitted_to_job_ids ON ' || schema_name || '.' || _table_name || ' USING gin(submitted_to_job_ids);';
    EXECUTE 'CREATE TRIGGER RS_' || schema_name || '_TR_' || _table_name || '_BI BEFORE INSERT ON ' || schema_name || '.' || _table_name ||
            ' FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid(''{"' || schema_name || '"}'', ''' || _table_name || ''', 12);';

    RETURN TRUE;
END;
$$
LANGUAGE plpgsql;

-- Delete all the necessary tables for a company.
CREATE OR REPLACE FUNCTION delete_tables_for_company(company_name VARCHAR)
RETURNS boolean AS
$$
DECLARE
    company_name_formatted text DEFAULT lower(company_name);
    schema_name text;
    table_base_name text;
    _table_name text;
    --query_result int;
BEGIN
    company_name_formatted := regexp_replace(company_name_formatted, '[^a-z_]', '', 'g');
    company_name_formatted := regexp_replace(company_name_formatted, '[_]{2,}', '_', 'g');
    
    schema_name := 'users';
    table_base_name := 'user_recruiter';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    IF NOT EXISTS(SELECT * FROM information_schema.tables WHERE table_schema = schema_name
                  AND table_name = _table_name) THEN
        RETURN FALSE;
    END IF;
    
    -- We must remove certain tables first because they have columns that depend on other
    -- tables.

    schema_name := 'jobs';
    table_base_name := 'job';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'DROP TABLE ' || schema_name || '.' || _table_name || ';';

    schema_name := 'candidates';
    table_base_name := 'candidate';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'DROP TABLE ' || schema_name || '.' || _table_name || ';';

    --EXECUTE 'SELECT id from companies.company' INTO query_result;
    --RAISE NOTICE 'query_result: %', query_result;
    DELETE FROM companies.company WHERE system_name = company_name_formatted;

    schema_name := 'users';
    table_base_name := 'user_log_recruiter';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'DROP TABLE ' || schema_name || '.' || _table_name || ';';
    table_base_name := 'user_log_employee';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'DROP TABLE ' || schema_name || '.' || _table_name || ';';
    table_base_name := 'user_employee_product_purchase';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'DROP TABLE ' || schema_name || '.' || _table_name || ';';
    table_base_name := 'user_recruiter';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'DROP TABLE ' || schema_name || '.' || _table_name || ';';
    table_base_name := 'user_employee';
    _table_name := table_base_name || '_co_' || company_name_formatted;
    EXECUTE 'DROP TABLE ' || schema_name || '.' || _table_name || ';';
    
    RETURN TRUE;
END;
$$
LANGUAGE plpgsql;
