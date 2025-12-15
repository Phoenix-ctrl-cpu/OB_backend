-- ============================================
-- Helper Functions
-- Run this on DESTINATION database (cardinal-db)
-- ============================================

-- Function to lookup UUID by source_id
-- This uses the source_id column we added to destination tables
CREATE OR REPLACE FUNCTION lookup_uuid_by_source_id(
    p_table_name TEXT,
    p_source_id INTEGER
)
RETURNS UUID AS $$
DECLARE
    v_uuid UUID;
BEGIN
    -- Lookup UUID using source_id column
    EXECUTE format('SELECT id FROM %I WHERE source_id = $1', p_table_name)
    INTO v_uuid
    USING p_source_id;
    
    IF v_uuid IS NULL THEN
        RAISE EXCEPTION 'Record not found in % with source_id=%', p_table_name, p_source_id;
    END IF;
    
    RETURN v_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to get or create category
-- Automatically creates categories from issues.category values
CREATE OR REPLACE FUNCTION get_or_create_category(p_category_name VARCHAR)
RETURNS UUID AS $$
DECLARE
    v_category_id UUID;
    v_category VARCHAR;
BEGIN
    -- Handle NULL or empty category and trim whitespace
    IF p_category_name IS NULL OR p_category_name = '' OR TRIM(p_category_name) = '' THEN
        v_category := 'Uncategorized';
    ELSE
        v_category := TRIM(p_category_name);  -- Trim whitespace to normalize
    END IF;
    
    -- Try to find existing category
    SELECT id INTO v_category_id
    FROM categories
    WHERE name = v_category;
    
    -- Create if not exists
    IF v_category_id IS NULL THEN
        INSERT INTO categories (id, name, created_at, updated_at)
        VALUES (uuid_generate_v4(), v_category, NOW(), NOW())
        RETURNING id INTO v_category_id;
        
        RAISE NOTICE 'Created new category: %', v_category;
    END IF;
    
    RETURN v_category_id;
END;
$$ LANGUAGE plpgsql;

-- Helper function to create temporary tutor lookup table
-- This table maps tutor_id (from source_tutors.id) to user_uuid (from users.id)
-- Should be called once before migrating tables that need tutor lookups
CREATE OR REPLACE FUNCTION create_tutor_lookup_table()
RETURNS VOID AS $$
DECLARE
    v_unmapped_count INTEGER;
BEGIN
    -- Drop if exists (in case of re-run)
    DROP TABLE IF EXISTS temp_tutor_lookup;
    
    -- Create temporary table with tutor_id -> user_uuid mapping
    CREATE TEMP TABLE temp_tutor_lookup (
        tutor_id INTEGER PRIMARY KEY,
        user_uuid UUID
    );
    
    -- Populate with all tutors from source_tutors
    -- CRITICAL: Only use direct source_id match to ensure correct mapping
    -- Tutors MUST be migrated with source_id = tutor.id (as done in migrate_users())
    INSERT INTO temp_tutor_lookup (tutor_id, user_uuid)
    SELECT DISTINCT
        st.id AS tutor_id,
        -- ONLY use direct source_id match - this is the ONLY reliable method
        -- If tutor was migrated correctly, source_id = tutor.id
        (SELECT u.id FROM users u WHERE u.source_id = st.id AND u.type = 'Tutor' LIMIT 1) AS user_uuid
    FROM source_tutors st;
    
    -- Report any tutors that couldn't be mapped (shouldn't happen if migration is correct)
    SELECT COUNT(*) INTO v_unmapped_count
    FROM temp_tutor_lookup
    WHERE user_uuid IS NULL;
    
    IF v_unmapped_count > 0 THEN
        RAISE WARNING 'WARNING: % tutors could not be mapped to users. These tutors may not have been migrated correctly.', v_unmapped_count;
    END IF;
    
    -- Create index for fast lookups
    CREATE INDEX IF NOT EXISTS idx_temp_tutor_lookup_user_uuid ON temp_tutor_lookup(user_uuid);
    
    RAISE NOTICE 'Created tutor lookup table with % tutors', (SELECT COUNT(*) FROM temp_tutor_lookup WHERE user_uuid IS NOT NULL);
END;
$$ LANGUAGE plpgsql;


-- Helper function to safely convert TEXT to JSONB
-- Returns {} if text is null/empty, or wraps invalid JSON in a 'raw' field
CREATE OR REPLACE FUNCTION safe_text_to_jsonb(p_text TEXT)
RETURNS JSONB AS $$
BEGIN
    -- Handle NULL or empty
    IF p_text IS NULL OR TRIM(p_text) = '' THEN
        RETURN '{}'::JSONB;
    END IF;
    
    -- Try to parse as JSONB
    BEGIN
        RETURN p_text::JSONB;
    EXCEPTION WHEN OTHERS THEN
        -- If parsing fails, wrap in an object with 'raw' field
        RETURN jsonb_build_object('raw', p_text);
    END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Grant execute permissions
-- Uncomment and replace with your actual database role/username:
-- GRANT EXECUTE ON FUNCTION lookup_uuid_by_source_id(TEXT, INTEGER) TO your_username;
-- GRANT EXECUTE ON FUNCTION get_or_create_category(VARCHAR) TO your_username;
-- GRANT EXECUTE ON FUNCTION create_tutor_lookup_table() TO your_username;
-- GRANT EXECUTE ON FUNCTION safe_text_to_jsonb(TEXT) TO your_username;
--
-- Or grant to PUBLIC (all users - less secure):
-- GRANT EXECUTE ON FUNCTION lookup_uuid_by_source_id(TEXT, INTEGER) TO PUBLIC;
-- GRANT EXECUTE ON FUNCTION get_or_create_category(VARCHAR) TO PUBLIC;
-- GRANT EXECUTE ON FUNCTION create_tutor_lookup_table() TO PUBLIC;
-- GRANT EXECUTE ON FUNCTION safe_text_to_jsonb(TEXT) TO PUBLIC;

