-- 
-- Jobs schema
-- -------------------------------------------------------

CREATE SCHEMA jobs;

CREATE TYPE job_type AS ENUM ('full_time', 'part_time', 'contract', 'contract_to_hire');
CREATE TYPE job_status AS ENUM ('open', 'paused', 'closed');
CREATE TYPE job_work_model AS ENUM ('in_office', 'remote', 'hybrid', 'on_the_road');
CREATE TYPE job_seniority_level AS ENUM ('internship', 'entry_level', 'associate', 'mid_senior_level', 'director', 'executive', 'not_applicable');
CREATE TYPE job_pay_type AS ENUM ('pay_range', 'exact_pay_amount');
CREATE TYPE job_currency_type AS ENUM ('usd', 'eur', 'cad');
CREATE TYPE job_pay_frequency AS ENUM ('annually', 'monthly', 'weekly', 'daily', 'hourly');
CREATE TYPE job_fee_type AS ENUM ('percentage_of_salary', 'flat_rate');
CREATE TYPE job_form_type AS ENUM ('w2', 'ten99', 'none');
CREATE TYPE job_recruit_from AS ENUM ('local_within_commutable_distance', 'regional', 'anywhere_in_the_united_states', 'worldwide');

CREATE TABLE jobs.job (
    id bigint PRIMARY KEY,
    type job_type NOT NULL,
    average_hours_per_week int DEFAULT 40, 
    overtime_pay boolean DEFAULT true, 
    number_of_open_positions int DEFAULT 1, 
    form_type job_form_type DEFAULT 'none',
    relocation_expense varchar DEFAULT '',
    sponsorship boolean DEFAULT false,
    travel_required boolean DEFAULT false,
    contract_duration varchar DEFAULT '',
    benefits boolean default true, 
    company_id int REFERENCES companies.company(id) NOT NULL,
    status job_status NOT NULL,
    title varchar NOT NULL,
    client_name varchar DEFAULT NULL,
    client_name_visibility boolean DEFAULT true,
    description_html varchar NOT NULL,
    description_keywords varchar[] DEFAULT array[]::varchar[],
    experience_requirements varchar DEFAULT '',
    pay_type job_pay_type DEFAULT NULL,
    exact_pay int DEFAULT NULL,
    minimum_pay int DEFAULT NULL,
    maximum_pay int DEFAULT NULL,
    currency_type job_currency_type default NULL,
    pay_frequency job_pay_frequency default NULL,
    work_model job_work_model NOT NULL,
    num_minimum_days_in_office int DEFAULT 0,
    location varchar DEFAULT NULL,
    recruit_from job_recruit_from DEFAULT 'worldwide',
    seniority_level job_seniority_level NOT NULL,
    permission_allow_recruiters_to_repost boolean DEFAULT false,
    fee_type job_fee_type DEFAULT 'percentage_of_salary',
    fee_percentage varchar NOT NULL,
    fee_flat_rate int DEFAULT 0,
    alternate_terms varchar DEFAULT NULL,
    client_specified_terms varchar DEFAULT NULL,
    creator_user_employee_id bigint REFERENCES users.user_employee(id) DEFAULT NULL,
    creator_user_search_firm_id bigint REFERENCES users.user_search_firm(id) DEFAULT NULL,
    created_at timestamptz DEFAULT now_utc(),
    closed_at timestamptz DEFAULT NULL
);

CREATE INDEX job_idx_company_id
          ON jobs.job(company_id);
CREATE INDEX job_idx_creator_user_employee_id
          ON jobs.job(creator_user_employee_id);
CREATE INDEX job_idx_creator_user_search_firm_id
          ON jobs.job(creator_user_search_firm_id);

-- --- --- --- --- --- --- --- --- --- --- --- --- --- ---

  CREATE TRIGGER RS_jobs_TR_job_BI
BEFORE INSERT ON jobs.job
FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid('{"jobs"}', 'job', 10);
