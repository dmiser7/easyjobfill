-- 
-- File:
--   configure-database.sql
-- 
-- Description:
--   The database configuration script
-- 

\set DATABASE_NAME easyjobfill_main
\set USER_ADMIN_NAME admin
\set USER_PUBLIC_NAME easyjobfill_public

-- Note: Do not remove schema "public" from the search path.
ALTER ROLE :USER_PUBLIC_NAME
       SET search_path
        TO public;
-- ALTER ROLE :USER_ADMIN_NAME SET search_path TO
--   public;

GRANT USAGE
  ON SCHEMA authentication, configuration_entities, users,
            verification, files, jobs, companies, candidates, messages
         TO :USER_PUBLIC_NAME;

GRANT ALL PRIVILEGES
       ON ALL TABLES
           IN SCHEMA authentication, configuration_entities, users,
                     verification, files, jobs, companies, candidates, messages
                  TO :USER_PUBLIC_NAME;
