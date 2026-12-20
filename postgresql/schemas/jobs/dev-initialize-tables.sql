-- 
-- Jobs schema development initialization
-- -------------------------------------------------------

BEGIN;

DELETE FROM jobs.job;

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords, 
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                      experience_requirements, location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (8474612581, 'full_time', 3612047, 'open', 'Sr Software Engineer', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{"Java","Backend","SQL","Database"}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, 'Mineapolis, MN', 'not_applicable', 
             'in_office', 0, 'flat_rate', 
             25, 2000, 23, '2024-08-07T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                      experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (10940117552, 'part_time', 3612047, 'open', 'Mobile App Engineer', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{"Java","Backend","SQL","Database"}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, NULL,
             'not_applicable', 'remote', 0,  'flat_rate', 
             25, 2000, 23, '2024-08-06T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (192405439811, 'contract', 3612047, 'open', 'Quality Assurance Tester', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{"Java","Backend","SQL","Database"}', 
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, 'Mineapolis, MN',
             'not_applicable', 'in_office', 0,  'flat_rate', 
             25, 2000, 23, '2024-08-05T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (192205439211, 'part_time', 3612047, 'open', 'Accountant', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{"Accounting","Finance"}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, NULL,
             'not_applicable', 'hybrid', 1,  'flat_rate', 
             25, 2000, 23, '2024-08-04T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (192455439211, 'contract_to_hire', 3612047, 'closed', 'Information Security Analyst', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{"Information","Information Security"}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, 'Mineapolis, MN',
             'not_applicable', 'remote', 0,  'flat_rate', 
             25, 2000, 23, '2024-08-03T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (192405439511, 'full_time', 3612047, 'closed', 'Data Scientist', '<div>Identify and analyze data sources.</div>',
             '{"Data science","Inforation Technology"}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, 'Mineapolis, MN',
             'not_applicable', 'hybrid', 2,  'flat_rate', 
             25, 2000, 23, '2024-08-02T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (94271045518, 'full_time', 3612047, 'closed', 'System Programmer', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{"Java","Backend","SQL","Database"}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, 'Mineapolis, MN (In office 1 day a week)',
             'not_applicable', 'hybrid', 2,  'flat_rate', 
             25, 2000, 23, '2024-08-01T17:44:28.285');

-- Second company

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (24640117221, 'part_time', 9814762, 'open', 'Customer Service Representative', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, NULL,
             'not_applicable', 'remote', 0,  'flat_rate', 
             25, 2000, 24, '2024-08-06T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (88940119371, 'part_time', 9814762, 'open', 'Production Worker - Temporary, Part Time', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, NULL,
             'not_applicable', 'remote', 0,  'flat_rate', 
             25, 2000, 24, '2024-08-06T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (77949307552, 'part_time', 9814762, 'open', 'Insurance Product Analyst, State Management', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, NULL,
             'not_applicable', 'remote', 0,  'flat_rate', 
             25, 2000, 24, '2024-08-06T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (20940115532, 'part_time', 9814762, 'open', 'Clay Sculptor', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, NULL,
             'not_applicable', 'remote', 0,  'flat_rate', 
             25, 2000, 24, '2024-08-06T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (41610117552, 'part_time', 9814762, 'open', 'Associate Actuary', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, NULL,
             'not_applicable', 'remote', 0,  'flat_rate', 
             25, 2000, 24, '2024-08-06T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (62880117552, 'part_time', 9814762, 'open', 'Digital Sculptor', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, NULL,
             'not_applicable', 'remote', 0,  'flat_rate', 
             25, 2000, 24, '2024-08-06T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (20973187552, 'part_time', 9814762, 'open', 'District Sales Manger', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, NULL,
             'not_applicable', 'remote', 0,  'flat_rate', 
             25, 2000, 24, '2024-08-06T17:44:28.285');

INSERT INTO jobs.job (id, type, company_id, status, title, description_html, description_keywords,
                        pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency,
                        experience_requirements,location, seniority_level, work_model,
                      num_minimum_days_in_office, fee_type,
                      fee_percentage, fee_flat_rate, creator_user_employee_id, created_at)
     VALUES (32110117552, 'part_time', 9814762, 'open', 'RESS Assembly Business Manager', '<h3>This is a test description.</h3><h3>First header</h3><p>Section text here</p>',
             '{}',
             'exact_pay_amount', 6000, 0, 0, 'usd', 'monthly',
             NULL, NULL,
             'not_applicable', 'remote', 0,  'flat_rate', 
             25, 2000, 24, '2024-08-06T17:44:28.285');

COMMIT;

