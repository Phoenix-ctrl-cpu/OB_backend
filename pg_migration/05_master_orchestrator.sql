-- ============================================
-- Master Migration Orchestrator
-- Run this on DESTINATION database (cardinal-db)
-- This runs all migration functions in the correct order
-- Each step runs in its own transaction and commits
-- ============================================

DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Starting Full Migration';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';
    RAISE NOTICE 'Note: Migration indexes/constraints should be created by running 02_create_foreign_tables.sql';
END $$;

-- Step 1: Migrate reference data first
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_subjects();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ subjects: % records in % seconds', v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

-- Step 2: Extract categories from issues (must be before issues migration)
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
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
    RAISE NOTICE '✓ categories (from issues): % unique categories in % seconds', 
        v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

-- Step 3: Migrate users (must be before assignments and sessions)
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_users();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ users (including tutors): % records in % seconds', v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

-- Step 3a: Create tutor lookup table (must be after users migration)
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
BEGIN
    v_start_time := clock_timestamp();
    PERFORM create_tutor_lookup_table();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ tutor_lookup_table: created in % seconds', EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

-- Step 3b: Populate user_roles (depends on users)
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_user_roles();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ user_roles: % records in % seconds', v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

-- Step 4: Migrate main entities
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_students();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ students: % records in % seconds', v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_parents();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ parents: % records in % seconds', v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

-- Step 5: Migrate issues (depends on categories)
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    SELECT * INTO v_count FROM migrate_issues();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ issues: % records in % seconds', v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

-- Step 6: Migrate assignments (depends on users/tutors) - chunked processing (OPTIMIZED)
-- Process all source records using incrementing OFFSET
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
    v_chunk_num INTEGER := 0;
    v_total_source_records INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    
    -- Get total source records
    SELECT COUNT(*) INTO v_total_source_records FROM source_assignments;
    
    RAISE NOTICE '  Starting assignments migration (% source records)...', v_total_source_records;
    
    -- Process all source records using incrementing OFFSET
    LOOP
        v_chunk_num := v_chunk_num + 1;
        
        SELECT migrate_assignments_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
        
        v_total_count := v_total_count + v_chunk_count;
        
        -- Exit if offset exceeds total records
        IF v_offset >= v_total_source_records THEN
            EXIT;
        END IF;
        
        RAISE NOTICE '  Completed chunk %: % records in chunk (total migrated: %, offset: %)', v_chunk_num, v_chunk_count, v_total_count, v_offset;
        
        v_offset := v_offset + v_chunk_size;
    END LOOP;
    
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ assignments: % records in % seconds', v_total_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;  -- Commit entire assignments migration

-- Step 7: Migrate junction tables
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    SELECT migrated_count INTO v_count FROM migrate_students_subjects();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ students_subjects: % records in % seconds', v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

-- Migrate assignments_students - chunked with commits (OPTIMIZED)
-- Process all source records using incrementing OFFSET
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
    v_chunk_num INTEGER := 0;
    v_total_source_records INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    
    -- Get total source records
    SELECT COUNT(*) INTO v_total_source_records FROM source_assignments_students;
    
    RAISE NOTICE '  Starting assignments_students migration (% source records)...', v_total_source_records;
    
    -- Process all source records using incrementing OFFSET
    LOOP
        v_chunk_num := v_chunk_num + 1;
        
        SELECT migrate_assignments_students_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
        
        v_total_count := v_total_count + v_chunk_count;
        
        -- Exit if offset exceeds total records
        IF v_offset >= v_total_source_records THEN
            EXIT;
        END IF;
        
        RAISE NOTICE '  Completed chunk %: % records in chunk (total migrated: %, offset: %)', v_chunk_num, v_chunk_count, v_total_count, v_offset;
        
        v_offset := v_offset + v_chunk_size;
    END LOOP;
    
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ assignments_students: % records in % seconds', v_total_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;  -- Commit entire assignments_students migration

-- Migrate assignments_subjects - chunked with commits (OPTIMIZED)
-- Process all source records using incrementing OFFSET
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
    v_chunk_num INTEGER := 0;
    v_total_source_records INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    
    -- Get total source records to know when we're done
    SELECT COUNT(*) INTO v_total_source_records FROM source_assignments_subjects;
    
    RAISE NOTICE '  Starting assignments_subjects migration (% source records)...', v_total_source_records;
    
    -- Process all source records using incrementing OFFSET
    LOOP
        v_chunk_num := v_chunk_num + 1;
        
        SELECT migrate_assignments_subjects_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
        
        v_total_count := v_total_count + v_chunk_count;
        
        -- If we got fewer records than chunk size, we've reached the end
        -- OR if offset exceeds total records
        IF v_chunk_count = 0 OR v_offset >= v_total_source_records THEN
            EXIT;
        END IF;
        
        RAISE NOTICE '  Completed chunk %: % records in chunk (total migrated: %, offset: %)', v_chunk_num, v_chunk_count, v_total_count, v_offset;
        
        v_offset := v_offset + v_chunk_size;
    END LOOP;
    
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ assignments_subjects: % records in % seconds', v_total_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;  -- Commit entire assignments_subjects migration

DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    SELECT migrated_count INTO v_count FROM migrate_student_parents();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ student_parents: % records in % seconds', v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    SELECT migrated_count INTO v_count FROM migrate_students_issues();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ students_issues: % records in % seconds', v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_count INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    SELECT migrated_count INTO v_count FROM migrate_tutors_subjects();
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ tutors_subjects: % records in % seconds', v_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;

-- Step 8: Migrate tutoring_sessions → assignment_sessions - chunked with commits (OPTIMIZED)
-- Process all source records using incrementing OFFSET
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
    v_chunk_num INTEGER := 0;
    v_total_source_records INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    
    -- Get total source records
    SELECT COUNT(*) INTO v_total_source_records FROM source_tutoring_sessions;
    
    RAISE NOTICE '  Starting assignment_sessions migration (% source records)...', v_total_source_records;
    
    -- Process all source records using incrementing OFFSET
    LOOP
        v_chunk_num := v_chunk_num + 1;
        
        SELECT migrate_assignment_sessions_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
        
        v_total_count := v_total_count + v_chunk_count;
        
        -- Exit if offset exceeds total records
        IF v_offset >= v_total_source_records THEN
            EXIT;
        END IF;
        
        RAISE NOTICE '  Completed chunk %: % records in chunk (total migrated: %, offset: %)', v_chunk_num, v_chunk_count, v_total_count, v_offset;
        
        v_offset := v_offset + v_chunk_size;
    END LOOP;
    
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ assignment_sessions (from tutoring_sessions): % records in % seconds', v_total_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;  -- Commit entire assignment_sessions migration

-- Step 9: Migrate emails - chunked with commits (OPTIMIZED)
-- Process all source records using incrementing OFFSET
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
    v_chunk_num INTEGER := 0;
    v_total_source_records INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    
    -- Get total source records
    SELECT COUNT(*) INTO v_total_source_records FROM source_emails;
    
    RAISE NOTICE '  Starting emails migration (% source records)...', v_total_source_records;
    
    -- Process all source records using incrementing OFFSET
    LOOP
        v_chunk_num := v_chunk_num + 1;
        
        SELECT migrate_emails_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
        
        v_total_count := v_total_count + v_chunk_count;
        
        -- Exit if offset exceeds total records
        IF v_offset >= v_total_source_records THEN
            EXIT;
        END IF;
        
        RAISE NOTICE '  Completed chunk %: % records in chunk (total migrated: %, offset: %)', v_chunk_num, v_chunk_count, v_total_count, v_offset;
        
        v_offset := v_offset + v_chunk_size;
    END LOOP;
    
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ emails: % records in % seconds', v_total_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;  -- Commit entire emails migration

-- Step 10: Migrate versions (audit trail) - chunked with commits (OPTIMIZED)
-- Process all source records by filtering already-migrated records (no OFFSET to avoid performance issues)
DO $$
DECLARE
    v_start_time TIMESTAMP;
    v_end_time TIMESTAMP;
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 5000;
    v_chunk_num INTEGER := 0;
    v_total_source_records INTEGER;
    v_remaining_records INTEGER;
BEGIN
    v_start_time := clock_timestamp();
    
    -- Get total source records
    SELECT COUNT(*) INTO v_total_source_records FROM source_versions;
    
    RAISE NOTICE '  Starting versions migration (% source records)...', v_total_source_records;
    
    -- Process all source records by filtering already-migrated records
    LOOP
        BEGIN
            v_chunk_num := v_chunk_num + 1;
            
            -- Use offset 0 since function now filters internally
            SELECT migrate_versions_chunk(v_chunk_size, 0) INTO v_chunk_count;
            
            v_total_count := v_total_count + v_chunk_count;
            
            -- Check how many records remain (use LEFT JOIN for better performance)
            SELECT COUNT(*) INTO v_remaining_records
            FROM source_versions sv
            LEFT JOIN versions v ON v.source_id = sv.id
            WHERE v.id IS NULL;
            
            RAISE NOTICE '  Completed chunk %: % records in chunk (total migrated: %, remaining: %)', v_chunk_num, v_chunk_count, v_total_count, v_remaining_records;
            
            -- Exit if no more records to migrate
            IF v_chunk_count = 0 OR v_remaining_records = 0 THEN
                EXIT;
            END IF;
        EXCEPTION WHEN OTHERS THEN
            RAISE WARNING 'Error in versions chunk %: %', v_chunk_num, SQLERRM;
            -- Check if there are still records to migrate
            SELECT COUNT(*) INTO v_remaining_records
            FROM source_versions sv
            WHERE NOT EXISTS (
                SELECT 1 FROM versions v WHERE v.source_id = sv.id
            );
            IF v_remaining_records = 0 THEN
                EXIT;
            END IF;
        END;
    END LOOP;
    
    v_end_time := clock_timestamp();
    RAISE NOTICE '✓ versions: % records in % seconds', v_total_count, EXTRACT(EPOCH FROM (v_end_time - v_start_time));
END $$;
COMMIT;  -- Commit entire versions migration

DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Migration Complete!';
    RAISE NOTICE '========================================';
END $$;
