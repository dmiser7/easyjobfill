-- 
-- Companies initialization
-- -------------------------------------------------------

BEGIN;

DELETE FROM companies.company;

INSERT INTO companies.company (id, name, system_name, number_of_employees_range, owner_user_employee_id, assigned_user_recruiter_ids,
                               country_code, phone_number, email_address)
     VALUES (3612047, 'Aerotech, Inc.', 'aerotech-inc', '5001-10000', 23, '{ 4,5,6 }',
             1, '8490012121', 'darrin.miser@dlmprofessional.com');

INSERT INTO companies.company (id, name, system_name, number_of_employees_range, owner_user_employee_id, assigned_user_recruiter_ids,
                               country_code, phone_number, email_address)
     VALUES (9814762, 'General Motors', 'general-motors', '10001+', 24, '{ 4,5,6 }',
             1, '2719212451', 'taylormiller88@domain.com');

INSERT INTO companies.company (id, name, system_name, number_of_employees_range, owner_user_employee_id, assigned_user_recruiter_ids,
                               country_code, phone_number, email_address)
     VALUES (2621179, 'My Company 1', 'my-company-1', '5001-10000', 25, '{ 4,5,6 }',
             1, '1836100414', 'ajb397@yahoo.com');

INSERT INTO companies.company (id, name, system_name, number_of_employees_range, owner_user_employee_id, assigned_user_recruiter_ids,
                               country_code, phone_number, email_address)
     VALUES (8920111, 'My Company 2', 'my-company-2', '10001+', 26, '{ 4,5,6 }',
             1, '6117468825', 'testuser2@domain.com');

INSERT INTO companies.company (id, name, system_name, number_of_employees_range, owner_user_search_firm_id, assigned_user_recruiter_ids,
                               country_code, phone_number, email_address)
     VALUES (1905519, 'Searh Firm 1', 'search-firm-1', '10001+', 33, '{ 4,5,6 }',
             1, '6117468825', 'joemarston@gmail.com');

INSERT INTO companies.company (id, name, system_name, number_of_employees_range, owner_user_search_firm_id, assigned_user_recruiter_ids,
                               country_code, phone_number, email_address)
     VALUES (7712081, 'Searh Firm 2', 'search-firm-2', '10001+', 34, '{ 4,5,6 }',
             1, '6117468825', 'tomfisher@gmail.com');

COMMIT;
