-- 
-- Initialization
-- -------------------------------------------------------

BEGIN;

DELETE FROM messages.message_thread;

INSERT INTO messages.message_thread (id, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, last_message_text, last_message_from_user_recruiter_id, last_message_from_user_employee_id, last_message_sent_at, created_at)
     VALUES (8187461, NULL, 23, 6, NULL, 'Mike Burk - 6573224905; Jordan Thomson - 8792736012', 6, NULL, '2023-12-25T20:28:46.567Z', '2023-12-25T20:25:46.567Z');

-- INSERT INTO messages.message_thread (id, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, last_message_text, last_message_from_user_recruiter_id, last_message_from_user_employee_id, last_message_sent_at, created_at)
--      VALUES (6180283, 5, NULL, NULL, 23, 'Anytime.', 5, NULL, '2023-12-20T21:41:46.567Z', '2023-12-20T21:37:46.567Z');

INSERT INTO messages.message_thread (id, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, last_message_text, last_message_from_user_recruiter_id, last_message_from_user_employee_id, last_message_sent_at, created_at)
     VALUES (5371063, 4, NULL, NULL, 23, 'No problem.', 4, NULL, '2023-12-28T23:43:46.567Z', '2023-12-28T23:37:46.567Z');

-- ------------------------------------------------------------------------

DELETE FROM messages.message;

INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
     VALUES (8187461, 'Hey. Do you have new candidates for the Accountant job?', NULL, 23, 6, NULL, '2023-12-25T20:25:46.567Z');

INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
     VALUES (8187461, 'Yes, I can send you their names and numbers.', 6, NULL, NULL, 23, '2023-12-25T20:26:46.567Z');

INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
     VALUES (8187461, 'Okay. That sounds perfect! Thanks.', NULL, 23, 6, NULL, '2023-12-25T20:27:46.567Z');

INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
     VALUES (8187461, 'Mike Burk - 6573224905; Jordan Thomson - 8792736012', 6, NULL, NULL, 23, '2023-12-25T20:28:46.567Z');

-- ------------------------------------------------------------------------

-- INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
--      VALUES (6180283, 'I know some candidates that might be a good fit for your Information Analyist job. Are you interested?', 5, NULL, NULL, 23, '2023-12-20T21:37:46.567Z');

-- INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
--      VALUES (6180283, 'Yes! Absolutely. Please send them over.', NULL, 23, 5, NULL, '2023-12-20T21:38:46.567Z');

-- INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
--      VALUES (6180283, 'Okay. Mike George - mikegeorge33@gmail.com; James Pall - jamespall28@yahoo.com; Chris Jones - chrisjones68@gamil.com', 5, NULL, NULL, 23, '2023-12-20T21:39:46.567Z');

-- INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
--      VALUES (6180283, 'Thank you!', NULL, 23, 5, NULL, '2023-12-20T21:40:46.567Z');

-- INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
--      VALUES (6180283, 'Anytime.', 5, NULL, NULL, 23, '2023-12-20T21:41:46.567Z');

-- ------------------------------------------------------------------------

INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
     VALUES (5371063, 'Hey Mike. I know someone who might be good for the Accountant job. Are you intersted?', 4, NULL, NULL, 23, '2023-12-28T23:37:46.567Z');

INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
     VALUES (5371063, 'Hey Henry, sure, absolutely.', NULL, 23, 4, NULL, '2023-12-28T23:38:46.567Z');

INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
     VALUES (5371063, 'Okay. Richard Johnson - rjohnson77@gmail.com', 4, NULL, NULL, 23, '2023-12-28T23:39:46.567Z');

INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
     VALUES (5371063, 'Thank you!', NULL, 23, 4, NULL, '2023-12-28T23:40:46.567Z');

INSERT INTO messages.message (message_thread_id, message_text, sent_from_user_recruiter_id, sent_from_user_employee_id, sent_to_user_recruiter_id, sent_to_user_employee_id, sent_at)
     VALUES (5371063, 'No problem.', 4, NULL, NULL, 23, '2023-12-28T23:43:46.567Z');

COMMIT;
