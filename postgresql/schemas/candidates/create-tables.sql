--
-- Candidates schema
-- -------------------------------------------------------

CREATE SCHEMA candidates;
CREATE TYPE candidate_status AS ENUM ('in_review', 'attempted_contact', 'interview_scheduled', 'no_response_from_candidate', 'declined_offer', 'accepted_offer', 'hired', 'job_filled', 'another_candidate_hired', 'rejected_does_not_meet_requirements', 'rejected_more_qualified_candidates_in_pipeline', 'in_retention', 'already_applied_through_another_source', 'follow_up_request', 'comment_added', 'job_on_hold');

CREATE TABLE candidates.candidate (
    id bigint PRIMARY KEY,
    first_name varchar NOT NULL,
    last_name varchar NOT NULL,
    country_code smallint DEFAULT NULL,
    phone_number varchar DEFAULT NULL,
    email_address varchar DEFAULT NULL,
    birth_date timestamptz DEFAULT NULL,
    resume_file_pdf_id bigint REFERENCES files.file_pdf(id) DEFAULT NULL,
    other_file1_pdf_id bigint REFERENCES files.file_pdf(id) DEFAULT NULL,
    other_file2_pdf_id bigint REFERENCES files.file_pdf(id) DEFAULT NULL,
    other_file3_pdf_id bigint REFERENCES files.file_pdf(id) DEFAULT NULL,
    other_file4_pdf_id bigint REFERENCES files.file_pdf(id) DEFAULT NULL,
    -- Stored as text so the admin can add statuses (see the candidate_statuses setting).
    status varchar DEFAULT 'in_review',
    user_employee_comment varchar DEFAULT NULL,
    submitted_to_job_company_ids int[] DEFAULT array[]::int[],
    submitted_to_job_ids bigint[] DEFAULT array[]::bigint[],
    submitted_by_user_recruiter_id bigint REFERENCES users.user_recruiter(id) DEFAULT NULL,
    submitted_by_user_employee_id bigint REFERENCES users.user_employee(id) DEFAULT NULL,
    created_at timestamptz DEFAULT now_utc(),
    deleted_at timestamptz DEFAULT now_utc()
);

CREATE INDEX candidates_idx_email_address
          ON candidates.candidate(email_address);
CREATE INDEX candidates_idx_phone_number
          ON candidates.candidate(phone_number);
CREATE INDEX candidates_idx_submitted_to_job_company_ids
          ON candidates.candidate USING gin(submitted_to_job_company_ids);
CREATE INDEX candidates_idx_submitted_to_job_ids
          ON candidates.candidate USING gin(submitted_to_job_ids);

-- --- --- --- --- --- --- --- --- --- --- --- --- --- ---

  CREATE TRIGGER RS_candidates_TR_candidate_BI
BEFORE INSERT ON candidates.candidate
FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid('{"candidates"}', 'candidate', 12);
