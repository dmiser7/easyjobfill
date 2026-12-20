--
-- Initialization
-- -------------------------------------------------------

BEGIN;

DELETE FROM users.user_admin;

INSERT INTO users.user_admin (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, birth_date, created_at, is_verified)
     VALUES (1, 'darrinm742', 'Darrin', 'Miser', generate_password_hash('winter2703'), 1,
            '3109163548', 'test2@domain.com', '1990-02-19T18:54:15Z',
            '2023-04-13T18:54:15Z', true);

DELETE FROM users.user_recruiter;

INSERT INTO users.user_recruiter (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, birth_date, created_at, is_verified)
     VALUES (1, 'easyjobfill', 'Test', 'Account1', generate_password_hash('9iRjPWc3T8yRnmlQp5s'), 1,
            '7281859153', 'hello@easyjobfill.app', '1990-02-19T18:54:15Z',
            '2023-04-13T18:54:15Z', true);

INSERT INTO users.user_recruiter (id, name, first_name, last_name, passw_hash, email_address, created_at, is_verified)
     VALUES (2, 'easyjobfill2', 'Test', 'Account2', generate_password_hash('rl9PF4IN9STj2M3Zr1Y'), 'hello2@easyjobfill.app',
               '2023-04-13T18:54:15Z', true);

INSERT INTO users.user_recruiter (id, name, first_name, last_name, passw_hash, created_at, is_verified)
     VALUES (3, 'easyjobfill3', 'Test', 'Account3', generate_password_hash('winter'),
               '2023-04-13T18:54:15Z', true);

INSERT INTO users.user_recruiter (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (4, 'henrygeorge', 'Henry', 'George', generate_password_hash('winter'), 999,
            '8490012121', 'henrygeorge@domain.com', '2022-02-08T11:26:57Z', true);

INSERT INTO users.user_recruiter (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (5, 'christhomas', 'Chris', 'Thomas', generate_password_hash('winter'), 999,
            '8490382141', 'darrin.miser@dlmprofessional.com', '2021-05-08T11:26:57Z', true);

INSERT INTO users.user_recruiter (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (6, 'andrewpaul54', 'Andrew', 'Paul', generate_password_hash('winter'), 999,
            '2038273012', 'andrewpaul@domain.com', '2021-05-08T11:26:57Z', true);

INSERT INTO users.user_recruiter (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (7, 'lewisjones', 'Lewis', 'Jones', generate_password_hash('winter'), 999,
            '8490382141', 'lewisjones@domain.com', '2021-05-08T11:26:57Z', true);

INSERT INTO users.user_recruiter (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (8, 'rogermiller', 'Roger', 'Miller', generate_password_hash('winter'), 999,
            '8494382141', 'rogermiller@domain.com', '2021-05-08T11:26:57Z', true);

DELETE FROM users.user_employee;

INSERT INTO users.user_employee (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, birth_date, created_at, is_verified)
     VALUES (20, 'easyjobfill', 'Test', 'Account1', generate_password_hash('9iRjPWc3T8yRnmlQp5s'), 1,
            '7281859153', 'hello@easyjobfill.app', '1990-02-19T18:54:15Z',
            '2023-04-13T18:54:15Z', true);

INSERT INTO users.user_employee (id, name, first_name, last_name, passw_hash, email_address, created_at, is_verified)
     VALUES (21, 'easyjobfill2', 'Test', 'Account2', generate_password_hash('rl9PF4IN9STj2M3Zr1Y'), 'hello2@easyjobfill.app',
               '2023-04-13T18:54:15Z', true);

INSERT INTO users.user_employee (id, name, first_name, last_name, passw_hash, created_at, is_verified)
     VALUES (22, 'easyjobfill3', 'Test', 'Account3', generate_password_hash('winter'),
               '2023-04-13T18:54:15Z', true);

-- User that owns test company "Twitter, Inc."
INSERT INTO users.user_employee (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (23, 'mikejones35', 'Mike', 'Jones', generate_password_hash('winter'), 999,
            '8490012121', 'darrin.miser@dlmprofessional.com', '2022-02-08T11:26:57Z', true);

-- User that owns test company "General Motors"
INSERT INTO users.user_employee (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (24, 'taylormiller28', 'Taylor', 'Miller', generate_password_hash('winter'), 999,
            '2719212451', 'taylormiller88@domain.com', '2022-02-08T11:26:57Z', true);

INSERT INTO users.user_employee (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (25, 'testemployee1', 'Test', 'Employee1', generate_password_hash('winter'), 999,
            '1836100414', 'ajb397@yahoo.com', '2021-05-08T11:26:57Z', true);

INSERT INTO users.user_employee (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (26, 'testemployee2', 'Test', 'Employee2', generate_password_hash('winter'), 999,
            '6117468825', 'testuser2@domain.com', '2021-05-08T11:26:57Z', true);

DELETE FROM users.user_search_firm;

INSERT INTO users.user_search_firm (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, birth_date, created_at, is_verified)
     VALUES (30, 'easyjobfill', 'Test', 'Account1', generate_password_hash('9iRjPWc3T8yRnmlQp5s'), 1,
            '7281859153', 'hello@easyjobfill.app', '1990-02-19T18:54:15Z',
            '2023-04-13T18:54:15Z', true);

INSERT INTO users.user_search_firm (id, name, first_name, last_name, passw_hash, email_address, created_at, is_verified)
     VALUES (31, 'easyjobfill2', 'Test', 'Account2', generate_password_hash('rl9PF4IN9STj2M3Zr1Y'), 'hello2@easyjobfill.app',
               '2023-04-13T18:54:15Z', true);

INSERT INTO users.user_search_firm (id, name, first_name, last_name, passw_hash, created_at, is_verified)
     VALUES (32, 'easyjobfill3', 'Test', 'Account3', generate_password_hash('winter'),
               '2023-04-13T18:54:15Z', true);

INSERT INTO users.user_search_firm (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (33, 'joemarston35', 'Joe', 'Marston', generate_password_hash('winter'), 999,
            '8490012121', 'joemarston35@domain.com', '2022-02-08T11:26:57Z', true);

INSERT INTO users.user_search_firm (id, name, first_name, last_name, passw_hash, country_code, phone_number,
            email_address, created_at, is_verified)
     VALUES (34, 'tomfisher28', 'Tom', 'Fisher', generate_password_hash('winter'), 999,
            '2719212451', 'tomfisher28@domain.com', '2022-02-08T11:26:57Z', true);

UPDATE users.user_employee_log SET created_job_at = '2023-04-27T01:08:22Z' WHERE user_id = 23;

UPDATE users.user_search_firm_log SET created_job_at = '2023-04-27T01:08:22Z' WHERE user_id = 33;

DELETE FROM users.user_recruiter_favorites;

INSERT INTO users.user_recruiter_favorites (user_id, favorite_job_ids)
     VALUES (4, '{ "8474612581", "192405439811" }');

DELETE FROM users.user_employee_favorites;

INSERT INTO users.user_employee_favorites (user_id, favorite_job_ids)
     VALUES (23, '{ "8474612581", "192405439811" }');

DELETE FROM users.user_search_firm_favorites;

INSERT INTO users.user_search_firm_favorites (user_id, favorite_job_ids)
     VALUES (33, '{ "8474612581", "192405439811" }');

COMMIT;

