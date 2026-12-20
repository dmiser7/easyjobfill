-- 
-- Schema
-- -------------------------------------------------------

CREATE SCHEMA messages;
CREATE TYPE message_status AS ENUM ('sent', 'delivered');

-- Note: Even though a message thread consists of communication between two people,
--       we have "from" and "to" user ID columns only because this indicates who the
--       message thread was originally created by.
CREATE TABLE messages.message_thread (
    id bigint PRIMARY KEY,
    last_message_text varchar NOT NULL,
    last_message_from_user_recruiter_id bigint DEFAULT NULL,
    last_message_from_user_employee_id bigint DEFAULT NULL,
    last_message_from_user_search_firm_id bigint DEFAULT NULL,
    last_message_sent_at timestamptz DEFAULT now_utc(),
    sent_from_user_recruiter_id bigint REFERENCES users.user_recruiter(id) DEFAULT NULL,
    sent_from_user_employee_id bigint REFERENCES users.user_employee(id) DEFAULT NULL,
    sent_from_user_search_firm_id bigint REFERENCES users.user_search_firm(id) DEFAULT NULL,
    sent_to_user_recruiter_id bigint REFERENCES users.user_recruiter(id) DEFAULT NULL,
    sent_to_user_employee_id bigint REFERENCES users.user_employee(id) DEFAULT NULL,
    sent_to_user_search_firm_id bigint REFERENCES users.user_search_firm(id) DEFAULT NULL,
    created_at timestamptz DEFAULT now_utc()
);

CREATE TABLE messages.message (
    id bigint PRIMARY KEY,
    message_thread_id bigint REFERENCES messages.message_thread(id) NOT NULL,
    message_text varchar NOT NULL,
    sent_from_user_recruiter_id bigint REFERENCES users.user_recruiter(id) DEFAULT NULL,
    sent_from_user_employee_id bigint REFERENCES users.user_employee(id) DEFAULT NULL,
    sent_from_user_search_firm_id bigint REFERENCES users.user_search_firm(id) DEFAULT NULL,
    sent_to_user_recruiter_id bigint REFERENCES users.user_recruiter(id) DEFAULT NULL,
    sent_to_user_employee_id bigint REFERENCES users.user_employee(id) DEFAULT NULL,
    sent_to_user_search_firm_id bigint REFERENCES users.user_search_firm(id) DEFAULT NULL,
    status message_status DEFAULT NULL,
    sent_at timestamptz DEFAULT now_utc()
);

CREATE INDEX message_thread_idx_sent_from_user_recruiter_id
          ON messages.message_thread(sent_from_user_recruiter_id);
CREATE INDEX message_thread_idx_sent_from_user_employee_id
          ON messages.message_thread(sent_from_user_employee_id);
CREATE INDEX message_thread_idx_sent_from_user_search_firm_id
          ON messages.message_thread(sent_from_user_search_firm_id);
CREATE INDEX message_thread_idx_sent_to_user_recruiter_id
          ON messages.message_thread(sent_to_user_recruiter_id);
CREATE INDEX message_thread_idx_sent_to_user_employee_id
          ON messages.message_thread(sent_to_user_employee_id);
CREATE INDEX message_thread_idx_sent_to_user_search_firm_id
          ON messages.message_thread(sent_to_user_search_firm_id);

CREATE INDEX message_idx_sent_from_user_recruiter_id
          ON messages.message(sent_from_user_recruiter_id);
CREATE INDEX message_idx_sent_from_user_employee_id
          ON messages.message(sent_from_user_employee_id);
CREATE INDEX message_idx_sent_from_user_search_firm_id
          ON messages.message(sent_from_user_search_firm_id);
CREATE INDEX message_idx_sent_to_user_recruiter_id
          ON messages.message(sent_to_user_recruiter_id);
CREATE INDEX message_idx_sent_to_user_employee_id
          ON messages.message(sent_to_user_employee_id);
CREATE INDEX message_idx_sent_to_user_search_firm_id
          ON messages.message(sent_to_user_search_firm_id);

-- --- --- --- --- --- --- --- --- --- --- --- --- --- ---

  CREATE TRIGGER RS_messages_TR_message_thread_BI
BEFORE INSERT ON messages.message_thread
FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid('{"messages"}', 'message_thread', 10);

  CREATE TRIGGER RS_messages_TR_message_BI
BEFORE INSERT ON messages.message
FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid('{"messages"}', 'message', 10);
