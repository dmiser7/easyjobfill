-- 
-- Companies schema
-- -------------------------------------------------------

CREATE SCHEMA companies;

CREATE TYPE company_number_of_employees_range
    AS ENUM ('0-10', '11-50', '51-200', '201-500', '501-1000', '1001-5000', '5001-10000', '10001+');

CREATE TABLE companies.company (
    id int PRIMARY KEY,
    name varchar NOT NULL,
    system_name varchar NOT NULL,
    description varchar DEFAULT NULL,
    email_address varchar DEFAULT NULL UNIQUE,
    country_code smallint DEFAULT NULL,
    phone_number varchar DEFAULT NULL,
    number_of_employees_range company_number_of_employees_range NOT NULL,
    owner_user_employee_id bigint,
    owner_user_search_firm_id bigint,
    assigned_user_recruiter_ids bigint[] DEFAULT array[]::bigint[],
    created_at timestamptz DEFAULT now_utc(),
    deleted_at timestamptz DEFAULT NULL
);

CREATE INDEX company_idx_name
          ON companies.company(name);
CREATE INDEX company_idx_system_name
          ON companies.company(system_name);

-- --- --- --- --- --- --- --- --- --- --- --- --- --- ---

  CREATE TRIGGER RS_companies_TR_company_BI
BEFORE INSERT ON companies.company
FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid('{"companies"}', 'company', 6);
