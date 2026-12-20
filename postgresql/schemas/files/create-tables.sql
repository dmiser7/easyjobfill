-- 
-- Files schema
-- -------------------------------------------------------

CREATE SCHEMA files;

CREATE TABLE files.file_pdf (
    id bigint PRIMARY KEY,
    name varchar NOT NULL,
    pdf_file bytea NOT NULL,
    size_megabytes decimal(11, 4) NOT NULL,
    created_at timestamptz DEFAULT now_utc(),
    deleted_at timestamptz DEFAULT NULL
);

CREATE INDEX file_idx_name
          ON files.file_pdf(name);

-- --- --- --- --- --- --- --- --- --- --- --- --- --- ---

  CREATE TRIGGER RS_files_TR_file_pdf_BI
BEFORE INSERT ON files.file_pdf
FOR EACH ROW EXECUTE PROCEDURE create_schema_table_decimal_uuid('{"files"}', 'file_pdf', 10);
