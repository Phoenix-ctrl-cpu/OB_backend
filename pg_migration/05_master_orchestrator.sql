-- ============================================
-- Master Migration Orchestrator
-- Run this on DESTINATION database (cardinal-db)
-- This runs all migration functions in the correct order
-- ============================================

CREATE OR REPLACE FUNCTION run_full_migration()
RETURNS TABLE(
    step_name TEXT,
    records_migrated INTEGER,
    duration_seconds NUMERIC
) AS $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
    v_step TEXT;
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Starting Full Migration';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';
    
    -- Step 1: Migrate reference data first
    v_step := 'subjects';
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_subjects();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    -- Step 2: Extract categories from issues (must be before issues migration)
    v_step := 'categories (from issues)';
    v_start_time := clock_timestamp();
    -- Use a CTE to get distinct categories (trimmed) and check existence using LEFT JOIN
    WITH distinct_categories AS (
        SELECT DISTINCT TRIM(category) AS category_name
        FROM source_issues
        WHERE category IS NOT NULL 
          AND category != ''
          AND TRIM(category) != ''
    )
    INSERT INTO categories (id, name, created_at, updated_at)
    SELECT uuid_generate_v4(), dc.category_name, NOW(), NOW()
    FROM distinct_categories dc
    LEFT JOIN categories c ON c.name = dc.category_name
    WHERE c.id IS NULL;  -- Only insert if category doesn't exist
    GET DIAGNOSTICS v_count = ROW_COUNT;
    v_end_time := clock_timestamp();
    SELECT COUNT(*)::INTEGER INTO v_count FROM categories;
    RETURN QUERY SELECT v_step, v_count, 
        EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % unique categories in % seconds', v_step, 
        v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    -- Step 3: Migrate users (must be before assignments and sessions)
    v_step := 'users (including tutors)';
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_users();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    -- Step 3b: Populate user_roles (depends on users)
    v_step := 'user_roles';
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_user_roles();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    -- Step 4: Migrate main entities
    v_step := 'students';
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_students();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    v_step := 'parents';
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_parents();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    -- Step 5: Migrate issues (depends on categories)
    v_step := 'issues';
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_issues();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    -- Step 6: Migrate assignments (depends on users/tutors)
    v_step := 'assignments';
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_assignments();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    -- Step 7: Migrate junction tables
    v_step := 'students_subjects';
    v_start_time := clock_timestamp();
    SELECT migrated_count INTO v_count FROM migrate_students_subjects();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    v_step := 'assignments_students';
    v_start_time := clock_timestamp();
    SELECT migrated_count INTO v_count FROM migrate_assignments_students();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    v_step := 'assignments_subjects';
    v_start_time := clock_timestamp();
    SELECT migrated_count INTO v_count FROM migrate_assignments_subjects();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    v_step := 'student_parents';
    v_start_time := clock_timestamp();
    SELECT migrated_count INTO v_count FROM migrate_student_parents();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    v_step := 'students_issues';
    v_start_time := clock_timestamp();
    SELECT migrated_count INTO v_count FROM migrate_students_issues();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    v_step := 'tutors_subjects';
    v_start_time := clock_timestamp();
    SELECT migrated_count INTO v_count FROM migrate_tutors_subjects();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    -- Step 8: Migrate tutoring_sessions → assignment_sessions
    v_step := 'assignment_sessions (from tutoring_sessions)';
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_assignment_sessions();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    -- Step 9: Migrate emails (independent, can do last)
    v_step := 'emails';
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_emails();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    -- Step 10: Migrate versions (audit trail)
    v_step := 'versions';
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_versions();
    v_end_time := clock_timestamp();
    RETURN QUERY SELECT v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    RAISE NOTICE '✓ %: % records in % seconds', v_step, v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
    
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Migration Complete!';
    RAISE NOTICE '========================================';
    
END;
$$ LANGUAGE plpgsql;

-- Grant execute permission
-- Uncomment and replace with your actual database role/username:
-- GRANT EXECUTE ON FUNCTION run_full_migration() TO your_username;
--
-- Or grant to PUBLIC (all users - less secure):
-- GRANT EXECUTE ON FUNCTION run_full_migration() TO PUBLIC;

