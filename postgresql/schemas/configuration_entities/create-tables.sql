--
-- Configuration entities schema
-- -------------------------------------------------------
CREATE SCHEMA configuration_entities;

CREATE TABLE configuration_entities.configurations (
  id VARCHAR PRIMARY KEY,
  description VARCHAR NOT NULL,
  json JSONB NOT NULL
);

