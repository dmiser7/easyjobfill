-- 
-- File:
--   initialize-database.sql
-- 
-- Description:
--   The initialize database script
-- 

\connect easyjobfill_main;

-- ---------------------------------------------
--   Include relative global functions and procedures
-- ---------------------------------------------

\ir functions/app.sql;
\ir functions/util.sql;
\ir triggers/uuid_generators.sql

