
-- Generates a decimal id that is unique to one table across one or more schemas.
-- Arg 1: Array of schemas - this function checks for an available UUID across all the given schemas
-- Arg 2: Table
-- Arg 3: Number of 4-bit bytes to use (to get max number, do 2 ^ [num_4_byte_bytes * 4])
CREATE OR REPLACE FUNCTION create_schema_table_decimal_uuid()
RETURNS TRIGGER AS $$
DECLARE
  arg_schemas text[] := TG_ARGV[0];
  arg_table text := TG_ARGV[1];
  arg_num_bytes int := TG_ARGV[2];
  key text;
  qry text;
  found text;
  i text;
BEGIN
  IF NEW.id IS NOT NULL THEN
    RETURN NEW;
  END IF;

  FOREACH i IN ARRAY arg_schemas
  LOOP
    qry := format('%sSELECT id FROM %I.%I WHERE id = {id} UNION ALL ', qry, i, arg_table, '%s');
  END LOOP;
  SELECT SUBSTR(qry, 1, LENGTH(qry) - 10) INTO qry;

  LOOP
    -- Generate string bytes and re-encode to a decimal (base10).
    -- + lpad(hex, x, ... where x is the total length of the string created
    --   with gen_random_bytes(6)
    -- + ::bit(x) ... where x is the number of bytes from gen_random_bytes * 8
    -- + Note: The max length string will always be x*2 where x is
    --   the argument for gen_random_bytes
    -- Source: <http://stackoverflow.com/a/8335376>
    key := encode(gen_random_bytes(arg_num_bytes), 'hex');

    -- Note: This code is duplicated for each number of byte because casting to
    --       bit(x) requires a constant (no variables).
    -- TODO: Find a way to split this up into less duplicated statements.
    -- TODO: Using more than 6 bytes causes negative numbers but should be used

    IF arg_num_bytes < 2 THEN
      RAISE EXCEPTION 'Invalid number of 4-bit bytes specified for
          create_schema_table_decimal_uuid --> %', arg_num_bytes
          USING HINT = 'Minimum 2 required';
    ELSEIF arg_num_bytes = 2 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(8)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 3 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(12)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 4 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(16)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 5 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(20)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 6 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(24)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 7 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(28)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 8 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(32)::bigint
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 9 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(36)::bigint
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 10 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(40)::bigint
          AS int8_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 11 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(44)::bigint
          AS int8_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 12 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(48)::bigint
          AS int8_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSE
      RAISE EXCEPTION 'Invalid number of 4-bit bytes specified for
          create_schema_table_decimal_uuid --> %', arg_num_bytes
          USING HINT = 'Maximum 30 allowed';
    END IF;

    -- Base64 encoding contains 2 URL unsafe characters by default.
    -- The URL-safe version has these replacements.
    key := replace(key, '/', '_'); -- url safe replacement
    key := replace(key, '+', '-'); -- url safe replacement

    -- Concat the generated key (safely quoted) with the generated query
    -- and run it.
    -- SELECT id FROM "test" WHERE id='<my_id>' INTO found
    -- Now "found" will be the duplicated id or NULL.
    EXECUTE replace(qry, '{id}', key) INTO found;

    -- Check to see if found is NULL and leave loop if no collision was found.
    IF found IS NULL THEN
      EXIT;
    END IF;
    
  END LOOP;

  NEW.id = key;

  -- The RECORD returned here is what will actually be INSERTed,
  -- or what the next trigger will get if there is one.
  RETURN NEW;
END;
$$ LANGUAGE PLPGSQL;

-- Generates a decimal id that is unique to the user tables in the users schema
-- Arg 1: Array of schemas - this function checks for an available UUID across all the given schemas
-- Arg 2: Number of 4-bit bytes to use (to get max number, do 2 ^ [num_4_byte_bytes * 4])
CREATE OR REPLACE FUNCTION create_schema_user_tables_decimal_uuid()
RETURNS TRIGGER AS $$
DECLARE
  arg_schemas text[] := TG_ARGV[0];
  arg_num_bytes int := TG_ARGV[1];
  key text;
  qry1 text;
  qry2 text;
  qry3 text;
  found1 text;
  found2 text;
  i text;
BEGIN
  IF NEW.id IS NOT NULL THEN
    RETURN NEW;
  END IF;

  FOREACH i IN ARRAY arg_schemas
  LOOP
    qry1 := format('%sSELECT id FROM %I.user_recruiter WHERE id = {id} UNION ALL ', qry1, i, '%s');
    qry2 := format('%sSELECT id FROM %I.user_employee WHERE id = {id} UNION ALL ', qry2, i, '%s');
    qry3 := format('%sSELECT id FROM %I.user_search_firm WHERE id = {id} UNION ALL ', qry3, i, '%s');
  END LOOP;
  SELECT SUBSTR(qry1, 1, LENGTH(qry1) - 10) INTO qry1;
  SELECT SUBSTR(qry2, 1, LENGTH(qry2) - 10) INTO qry2;
  SELECT SUBSTR(qry3, 1, LENGTH(qry3) - 10) INTO qry3;

  LOOP
    -- Generate string bytes and re-encode to a decimal (base10).
    -- + lpad(hex, x, ... where x is the total length of the string created
    --   with gen_random_bytes(6)
    -- + ::bit(x) ... where x is the number of bytes from gen_random_bytes * 8
    -- + Note: The max length string will always be x*2 where x is
    --   the argument for gen_random_bytes
    -- Source: <http://stackoverflow.com/a/8335376>
    key := encode(gen_random_bytes(arg_num_bytes), 'hex');

    -- Note: This code is duplicated for each number of byte because casting to
    --       bit(x) requires a constant (no variables).
    -- TODO: Find a way to split this up into less duplicated statements.
    -- TODO: Using more than 6 bytes causes negative numbers but should be used

    IF arg_num_bytes < 2 THEN
      RAISE EXCEPTION 'Invalid number of 4-bit bytes specified for
          create_schema_table_decimal_uuid --> %', arg_num_bytes
          USING HINT = 'Minimum 2 required';
    ELSEIF arg_num_bytes = 2 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(8)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 3 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(12)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 4 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(16)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 5 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(20)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 6 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(24)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 7 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(28)::int
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 8 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(32)::bigint
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 9 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(36)::bigint
          AS int_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 10 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(40)::bigint
          AS int8_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 11 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(44)::bigint
          AS int8_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSEIF arg_num_bytes = 12 THEN
      SELECT ('x' || lpad(hex, arg_num_bytes*2, '0'))::bit(48)::bigint
          AS int8_val FROM (VALUES (key)) AS t(hex) INTO key;
    ELSE
      RAISE EXCEPTION 'Invalid number of 4-bit bytes specified for
          create_schema_table_decimal_uuid --> %', arg_num_bytes
          USING HINT = 'Maximum 30 allowed';
    END IF;

    -- Base64 encoding contains 2 URL unsafe characters by default.
    -- The URL-safe version has these replacements.
    key := replace(key, '/', '_'); -- url safe replacement
    key := replace(key, '+', '-'); -- url safe replacement

    -- Concat the generated key (safely quoted) with the generated query
    -- and run it.
    -- SELECT id FROM "test" WHERE id='<my_id>' INTO found
    -- Now "found" will be the duplicated id or NULL.
    EXECUTE replace(qry1, '{id}', key) INTO found1;
    EXECUTE replace(qry2, '{id}', key) INTO found2;
    EXECUTE replace(qry3, '{id}', key) INTO found2;

    -- Check to see if found is NULL and leave loop if no collision was found.
    IF found1 IS NULL AND found2 IS NULL THEN
      EXIT;
    END IF;
    
  END LOOP;

  NEW.id = key;

  -- The RECORD returned here is what will actually be INSERTed,
  -- or what the next trigger will get if there is one.
  RETURN NEW;
END;
$$ LANGUAGE PLPGSQL;