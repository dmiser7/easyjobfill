-- 
-- Files schema development initialization
-- -------------------------------------------------------

BEGIN;

DELETE FROM files.file_pdf;

-- Notes: Files that PostgreSQL accesses from within itself (commands running) need
--        to be placed in a directory that it can access them. This is any files
--        that get stored in the database. This SQL file itself does not need to be
--        moved because it gets runs by the main system user.

INSERT INTO files.file_pdf (id, name, pdf_file, size_megabytes, created_at)
     VALUES (91631904, 'sample-resume.pdf',
             pg_read_binary_file('/tmp/postgresql-setup/sample-resume.pdf'),
             1, '2023-11-07T17:44:28.285');

COMMIT;

