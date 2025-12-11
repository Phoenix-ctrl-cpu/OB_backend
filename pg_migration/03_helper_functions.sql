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

-- Grant execute permissions
-- Uncomment and replace with your actual database role/username:
-- GRANT EXECUTE ON FUNCTION lookup_uuid_by_source_id(TEXT, INTEGER) TO your_username;
-- GRANT EXECUTE ON FUNCTION get_or_create_category(VARCHAR) TO your_username;
--
-- Or grant to PUBLIC (all users - less secure):
-- GRANT EXECUTE ON FUNCTION lookup_uuid_by_source_id(TEXT, INTEGER) TO PUBLIC;
-- GRANT EXECUTE ON FUNCTION get_or_create_category(VARCHAR) TO PUBLIC;

