--
-- Initialization
-- -------------------------------------------------------

BEGIN;

DELETE FROM candidates.candidate;

INSERT INTO candidates.candidate (id, first_name, last_name, country_code, phone_number,
            email_address, birth_date, resume_file_pdf_id, created_at,
            submitted_to_job_company_ids, submitted_to_job_ids, submitted_by_user_recruiter_id,
            user_employee_comment)
     VALUES (41952, 'Mark', 'Bremell', 1, '5231859153', 'markbremell26@domain.com',
             '1990-02-19T18:54:15Z', 91631904, '2023-10-18T18:54:15Z', '{3612047}', '{8474612581}',
             4, 'Sample comment for Mark Bremell');

INSERT INTO candidates.candidate (id, first_name, last_name, country_code, phone_number,
            email_address, birth_date, resume_file_pdf_id, created_at,
            submitted_to_job_company_ids, submitted_to_job_ids, submitted_by_user_recruiter_id,
            user_employee_comment)
     VALUES (28910, 'Jacob', 'Crowell', 1, '8925170647', 'jacobcrowell@domain.com',
             '1990-02-19T18:54:15Z', 91631904, '2023-10-19T18:54:15Z', '{3612047}', '{8474612581}',
             4, 'Sample comment for Jacob Crowell');

INSERT INTO candidates.candidate (id, first_name, last_name, country_code, phone_number,
            email_address, birth_date, resume_file_pdf_id, created_at,
            submitted_to_job_company_ids, submitted_to_job_ids, submitted_by_user_recruiter_id,
            user_employee_comment)
     VALUES (91706, 'Josh', 'Tristen', 1, '5251859153', 'joshtristen77@domain.com',
             '1990-02-19T18:54:15Z', 91631904, '2023-10-18T18:54:15Z', '{3612047}', '{10940117552}',
             5, NULL);

INSERT INTO candidates.candidate (id, first_name, last_name, country_code, phone_number,
            email_address, birth_date, resume_file_pdf_id, created_at,
            submitted_to_job_company_ids, submitted_to_job_ids, submitted_by_user_recruiter_id,
            user_employee_comment)
     VALUES (13116, 'Tom', 'Mitchell', 1, '8325170647', 'tommitchell33@domain.com',
             '1990-02-19T18:54:15Z', 91631904, '2023-10-19T18:54:15Z', '{3612047}', '{10940117552}',
             5, NULL);

COMMIT;
