-- 
-- Schema
-- -------------------------------------------------------

CREATE SCHEMA notifications;
CREATE TYPE notification_status AS ENUM ('sent', 'delivered');

CREATE TABLE notifications.notification (
    id int PRIMARY KEY,
    notification_text varchar NOT NULL,
    sent_from_user_id bigint NOT NULL,
    sent_to_user_id bigint NOT NULL,
    status notification_status DEFAULT NULL,
    sent_at timestamptz DEFAULT now_utc()
);

CREATE INDEX notification_idx_sent_from_user_id
          ON notifications.notification(sent_from_user_id);
CREATE INDEX notification_idx_sent_to_user_id
          ON notifications.notification(sent_to_user_id);

-- --- --- --- --- --- --- --- --- --- --- --- --- --- ---

  CREATE TRIGGER RS_notifications_TR_notification_BI
BEFORE INSERT ON notifications.notification
FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid('{"notifications"}', 'notification', 10);
