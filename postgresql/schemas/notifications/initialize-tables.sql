-- 
-- Initialization
-- -------------------------------------------------------

BEGIN;

DELETE FROM notifications.notification;

--INSERT INTO notifications.notification (notification_text, sent_from_user_id, sent_to_user_id)
--     VALUES ('Hey. Did you decide on an accountant for the job?', 4, 4);

COMMIT;
