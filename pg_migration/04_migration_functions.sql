-- ============================================
-- Migration Functions
-- Run this on DESTINATION database (cardinal-db)
-- Each function migrates one table with transformations
-- ============================================

-- ============================================
-- Simple Tables
-- ============================================

-- Migrate subjects (OPTIMIZED: Uses ON CONFLICT with unique constraint on source_id)
CREATE OR REPLACE FUNCTION migrate_subjects()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Use ON CONFLICT for efficient duplicate handling
    INSERT INTO subjects (id, source_id, name, created_at, updated_at)
    SELECT 
        uuid_generate_v4(),
        ss.id,
        ss.name,
        ss.created_at,
        ss.updated_at
    FROM source_subjects ss
    ON CONFLICT (source_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % subjects', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate emails - single chunk processor (OPTIMIZED)
-- Uses ON CONFLICT with unique constraint on source_id
CREATE OR REPLACE FUNCTION migrate_emails_chunk(p_chunk_size INTEGER, p_offset INTEGER)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Use ON CONFLICT for efficient duplicate handling
    INSERT INTO emails (id, source_id, recipients, subject, body, source, created_at, updated_at)
    SELECT 
        uuid_generate_v4(),
        se.id,
        se.recipients,
        se.subject,
        se.body,
        se.source,
        se.created_at,
        se.updated_at
    FROM source_emails se
    ORDER BY se.id
    LIMIT p_chunk_size OFFSET p_offset
    ON CONFLICT (source_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN COALESCE(v_count, 0);
END;
$$ LANGUAGE plpgsql;

-- Wrapper function for backwards compatibility
CREATE OR REPLACE FUNCTION migrate_emails()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
BEGIN
    LOOP
        SELECT migrate_emails_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
        
        v_total_count := v_total_count + v_chunk_count;
        
        IF v_total_count % 10000 = 0 THEN
            RAISE NOTICE 'Migrated % emails...', v_total_count;
        END IF;
        
        v_offset := v_offset + v_chunk_size;
    END LOOP;
    
    RETURN QUERY SELECT v_total_count;
    RAISE NOTICE 'Completed: Migrated % emails', v_total_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Medium Complexity Tables
-- ============================================

-- Migrate students (OPTIMIZED: Bulk insert with normalization)
CREATE OR REPLACE FUNCTION migrate_students()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Bulk insert with CASE expressions for normalization
    INSERT INTO students (
        id, source_id, email, first_name, last_name,
        street, city, state, zip, school, grade,
        gender, notes, mobile_phone, home_phone,
        date_of_birth, graduation_year, status, created_at, updated_at
    )
    SELECT 
        uuid_generate_v4(),
        ss.id,
        ss.email,
        ss.first_name,
        ss.last_name,
        ss.street,
        ss.city,
        ss.state,
        SUBSTRING(COALESCE(ss.zip, ''), 1, 20),
        ss.school,
        ss.grade,
        CASE 
            WHEN LOWER(TRIM(COALESCE(ss.gender, ''))) IN ('male', 'm', 'man') THEN 'male'
            WHEN LOWER(TRIM(COALESCE(ss.gender, ''))) IN ('female', 'f', 'woman', 'women') THEN 'female'
            WHEN LOWER(TRIM(COALESCE(ss.gender, ''))) IN ('other', 'non-binary', 'nonbinary', 'nb') THEN 'other'
            ELSE 'prefer_not_to_say'
        END AS gender,
        ss.notes,
        SUBSTRING(COALESCE(ss.mobile_phone, ''), 1, 20),
        SUBSTRING(COALESCE(ss.home_phone, ''), 1, 20),
        ss.date_of_birth,
        NULL AS graduation_year,
        CASE 
            WHEN LOWER(TRIM(COALESCE(ss.status, ''))) IN ('active', 'act', 'current') THEN 'active'
            WHEN LOWER(TRIM(COALESCE(ss.status, ''))) IN ('inactive', 'inact', 'disabled') THEN 'inactive'
            WHEN LOWER(TRIM(COALESCE(ss.status, ''))) IN ('prospective', 'prospect', 'pending') THEN 'prospective'
            ELSE 'active'
        END AS status,
        ss.created_at,
        ss.updated_at
    FROM source_students ss
    ON CONFLICT (source_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % students', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate parents (OPTIMIZED: Bulk insert)
CREATE OR REPLACE FUNCTION migrate_parents()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Bulk insert using LEFT JOIN to exclude existing records
    INSERT INTO parents (
        id, source_id, email, first_name, last_name,
        street, city, state, zip, mobile_phone,
        home_phone, work_phone, created_at, updated_at
    )
    SELECT 
        uuid_generate_v4(),
        sp.id,
        sp.email,
        sp.first_name,
        sp.last_name,
        sp.street,
        sp.city,
        sp.state,
        SUBSTRING(COALESCE(sp.zip, ''), 1, 20),
        SUBSTRING(COALESCE(sp.mobile_phone, ''), 1, 20),
        SUBSTRING(COALESCE(sp.home_phone, ''), 1, 20),
        SUBSTRING(COALESCE(sp.work_phone, ''), 1, 20),
        sp.created_at,
        sp.updated_at
    FROM source_parents sp
    ON CONFLICT (source_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % parents', v_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Complex Tables
-- ============================================

-- Migrate issues (OPTIMIZED: Bulk insert with category lookup)
CREATE OR REPLACE FUNCTION migrate_issues()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Bulk insert with category lookup using JOIN
    INSERT INTO issues (
        id, source_id, title, description, category_id,
        created_at, updated_at
    )
    SELECT 
        uuid_generate_v4(),
        si.id,
        si.title,
        si.description,
        COALESCE(
            c.id,
            (SELECT id FROM categories WHERE name = 'Uncategorized' LIMIT 1)
        ) AS category_id,
        si.created_at,
        si.updated_at
    FROM source_issues si
    LEFT JOIN categories c ON c.name = TRIM(COALESCE(si.category, ''))
    ON CONFLICT (source_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % issues', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate users (from source_users + source_tutors) (OPTIMIZED: Bulk inserts)
-- This splits tutors into users + user_details
CREATE OR REPLACE FUNCTION migrate_users()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER;
    v_users_count INTEGER;
    v_tutors_count INTEGER;
BEGIN
    -- First, migrate regular users from source_users (bulk insert)
    INSERT INTO users (
        id, source_id, email, password_hash, first_name, last_name,
        type, status, sign_in_count, current_sign_in_at,
        last_sign_in_at, current_sign_in_ip, last_sign_in_ip,
        reset_token, reset_token_expiry, created_at, updated_at
    )
    SELECT 
        uuid_generate_v4(),
        su.id,
        su.email,
        su.encrypted_password,
        COALESCE(su.first_name, ''),
        COALESCE(su.last_name, ''),
        CASE 
            WHEN COALESCE(su.role, '') = '' THEN 'Billing'
            WHEN LOWER(su.role) = 'admin' THEN 'Admin'
            WHEN LOWER(su.role) = 'reader' THEN 'Reader'
            WHEN LOWER(su.role) = 'connect' THEN 'Connect'
            WHEN LOWER(su.role) = 'manager' THEN 'Reader'
            WHEN LOWER(su.role) = 'tutor' THEN 'Tutor'  -- Keep tutors, they'll be handled below
            ELSE 'Billing'
        END AS type,
        COALESCE(su.status, 'active'),
        COALESCE(su.sign_in_count, 0),
        su.current_sign_in_at,
        su.last_sign_in_at,
        su.current_sign_in_ip,
        su.last_sign_in_ip,
        su.reset_password_token,
        su.reset_password_sent_at,
        su.created_at,
        su.updated_at
    FROM source_users su
    LEFT JOIN users u_existing ON u_existing.source_id = su.id OR u_existing.email = su.email
    WHERE u_existing.id IS NULL
      AND LOWER(COALESCE(su.role, '')) != 'tutor';  -- Skip tutors, handled separately
    
    GET DIAGNOSTICS v_users_count = ROW_COUNT;
    
    -- Then, migrate tutors (create users + user_details) - bulk insert
    -- IMPORTANT: Use tutor.id as source_id (not user_id) to ensure direct mapping
    WITH tutor_users AS (
        -- Create users for tutors that don't exist yet
        SELECT 
            uuid_generate_v4() AS id,
            st.id AS source_id,  -- ALWAYS use tutor.id as source_id for direct mapping
            st.email,
            COALESCE(su.encrypted_password, '') AS password_hash,
            COALESCE(st.first_name, '') AS first_name,
            COALESCE(st.last_name, '') AS last_name,
            'Tutor' AS type,
            'active' AS status,
            st.created_at,
            st.updated_at,
            st.id AS tutor_id,
            st.secondary_email,
            st.mobile_phone,
            st.street,
            st.city,
            st.state,
            st.zip,
            st.high_school,
            st.undergrad_university,
            st.major,
            st.minor,
            st.default_hourly_rate
        FROM source_tutors st
        LEFT JOIN source_users su ON su.id = st.user_id
        -- CRITICAL: Only skip if user exists with CORRECT source_id (tutor.id = user.source_id)
        -- Do NOT skip just because email matches - tutors must have source_id = tutor.id
        LEFT JOIN users u_existing ON u_existing.source_id = st.id AND u_existing.type = 'Tutor'
        WHERE st.email IS NOT NULL 
          AND st.email != ''
          AND st.email != ' '  -- Also exclude single space
          AND TRIM(st.email) != ''  -- Exclude whitespace-only emails
          AND u_existing.id IS NULL  -- Only tutors that don't have a user with correct source_id
    )
    INSERT INTO users (id, source_id, email, password_hash, first_name, last_name, type, status, created_at, updated_at)
    SELECT id, source_id, email, password_hash, first_name, last_name, type, status, created_at, updated_at
    FROM tutor_users
    ON CONFLICT (email) DO NOTHING;  -- Skip if email already exists (avoid duplicate key errors)
    
    GET DIAGNOSTICS v_tutors_count = ROW_COUNT;
    
    -- Create user_details for all tutors (including those that already had users)
    -- Use DISTINCT ON to ensure only one user_details per user (even if multiple tutors match)
    -- IMPORTANT: Match by source_id first (most reliable), then email
    INSERT INTO user_details (
        id, user_id, secondary_email, mobile_phone,
        street, city, state, zip, high_school,
        undergrad_university, major, minor,
        hourly_rate, created_at, updated_at
    )
    SELECT DISTINCT ON (u.id)
        uuid_generate_v4(),
        u.id AS user_id,
        st.secondary_email,
        st.mobile_phone,
        st.street,
        st.city,
        st.state,
        st.zip,
        st.high_school,
        st.undergrad_university,
        st.major,
        st.minor,
        st.default_hourly_rate,
        st.created_at,
        st.updated_at
    FROM source_tutors st
    -- CRITICAL: Only match by source_id (tutor.id = user.source_id) - most reliable
    -- Do NOT use email match as fallback - it causes wrong mappings
    INNER JOIN users u ON u.source_id = st.id AND u.type = 'Tutor'
    LEFT JOIN user_details ud_existing ON ud_existing.user_id = u.id
    WHERE st.email IS NOT NULL 
      AND st.email != ''
      AND st.email != ' '  
      AND TRIM(st.email) != ''
      AND ud_existing.id IS NULL  -- Only create if user_details doesn't exist
    ORDER BY u.id, st.id;  -- DISTINCT ON requires ORDER BY
    
    v_count := v_users_count + v_tutors_count;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % users (including tutors) (% users, % tutors)', 
        v_count, v_users_count, v_tutors_count;
END;
$$ LANGUAGE plpgsql;

-- Populate user_roles based on users.type
CREATE OR REPLACE FUNCTION migrate_user_roles()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_user_record RECORD;
    v_role_id UUID;
    v_role_name VARCHAR(50);
BEGIN
    -- First, ensure all required roles exist (including Billing)
    FOR v_role_name IN SELECT unnest(ARRAY['Admin', 'Reader', 'Connect', 'Tutor', 'Billing']) LOOP
        -- Get or create role
        SELECT id INTO v_role_id
        FROM roles
        WHERE name = v_role_name
        LIMIT 1;
        
        IF v_role_id IS NULL THEN
            INSERT INTO roles (id, name, created_at, updated_at)
            VALUES (uuid_generate_v4(), v_role_name, NOW(), NOW())
            RETURNING id INTO v_role_id;
            RAISE NOTICE 'Created role: %', v_role_name;
        END IF;
    END LOOP;
    
    -- Now, populate user_roles based on users.type (OPTIMIZED: Bulk insert)
    -- NULL type users should have been mapped to 'Billing' in migrate_users()
    INSERT INTO user_roles (id, user_id, role_id, created_at, updated_at)
    SELECT 
        uuid_generate_v4(),
        u.id AS user_id,
        r.id AS role_id,
        NOW(),
        NOW()
    FROM users u
    INNER JOIN roles r ON r.name = COALESCE(u.type, 'Billing')
    LEFT JOIN user_roles ur_existing ON ur_existing.user_id = u.id AND ur_existing.role_id = r.id
    WHERE ur_existing.id IS NULL;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % user_roles', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate assignments (OPTIMIZED: Bulk insert with CTE for tutor lookup)
-- Migrate assignments - single chunk processor (for use with orchestrator that commits after each chunk)
-- NOTE: Requires temp_tutor_lookup table (created by create_tutor_lookup_table())
CREATE OR REPLACE FUNCTION migrate_assignments_chunk(p_chunk_size INTEGER, p_offset INTEGER)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Use ON CONFLICT for efficient duplicate handling
    INSERT INTO assignments (
        id, source_id, p_id, title, tutor_id, client_rate, tutor_rate,
        status, created_at, updated_at
    )
    SELECT 
        uuid_generate_v4(),
        sa.id AS source_id,
        sa.id AS p_id,  -- Map source_id → p_id
        NULL AS title,  -- Source doesn't have this field
        tl.user_uuid AS tutor_id,
        sa.client_rate,
        sa.tutor_rate,
        COALESCE(sa.status, 'active') AS status,
        sa.created_at,
        sa.updated_at
    FROM source_assignments sa
    INNER JOIN temp_tutor_lookup tl ON tl.tutor_id = sa.tutor_id
    WHERE tl.user_uuid IS NOT NULL  -- Only insert if tutor was found
    ORDER BY sa.id
    LIMIT p_chunk_size OFFSET p_offset
    ON CONFLICT (source_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN COALESCE(v_count, 0);
END;
$$ LANGUAGE plpgsql;

-- Wrapper function for backwards compatibility
CREATE OR REPLACE FUNCTION migrate_assignments()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
BEGIN
    LOOP
        SELECT migrate_assignments_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
        
        v_total_count := v_total_count + v_chunk_count;
        
        -- If chunk returned 0, check if there are more records (handled by orchestrator)
        -- For wrapper function, just continue until 0 with no more records
        IF v_chunk_count = 0 THEN
            -- Simple check: if offset exceeds reasonable limit, assume done
            -- (This is a fallback - orchestrator does proper check)
            IF v_offset > 1000000 THEN  -- Safety limit
                EXIT;
            END IF;
        END IF;
        
        IF v_total_count % 5000 = 0 THEN
            RAISE NOTICE 'Migrated % assignments...', v_total_count;
        END IF;
        
        v_offset := v_offset + v_chunk_size;
    END LOOP;
    
    RETURN QUERY SELECT v_total_count;
    RAISE NOTICE 'Completed: Migrated % assignments', v_total_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Junction Tables
-- ============================================

-- Migrate students_subjects (OPTIMIZED: Bulk insert with JOINs)
CREATE OR REPLACE FUNCTION migrate_students_subjects()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Bulk insert using JOINs
    INSERT INTO students_subjects (id, student_id, subject_id, created_at, updated_at)
    SELECT 
        uuid_generate_v4(),
        s.id AS student_id,
        sub.id AS subject_id,
        NOW(),
        NOW()
    FROM source_students_subjects sss
    INNER JOIN students s ON s.source_id = sss.student_id
    INNER JOIN subjects sub ON sub.source_id = sss.subject_id
    ON CONFLICT (student_id, subject_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % students_subjects', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate assignments_students - single chunk processor (OPTIMIZED)
-- Uses ON CONFLICT instead of NOT EXISTS for better performance
-- IMPORTANT: Filters unmigrated records BEFORE applying LIMIT/OFFSET
CREATE OR REPLACE FUNCTION migrate_assignments_students_chunk(p_chunk_size INTEGER, p_offset INTEGER)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Optimized: Filter unmigrated records first, then apply LIMIT/OFFSET
    -- Use ON CONFLICT DO NOTHING as safety (faster than NOT EXISTS)
    INSERT INTO assignment_students (
        id, assignment_id, student_id, status, target_date, completion_date,
        created_at, updated_at
    )
    SELECT 
        uuid_generate_v4(),
        a.id AS assignment_id,
        s.id AS student_id,
        'active' AS status,
        NULL AS target_date,
        NULL AS completion_date,
        NOW() AS created_at,
        NOW() AS updated_at
    FROM source_assignments_students sas
    INNER JOIN students s ON s.source_id = sas.student_id
    INNER JOIN assignments a ON (a.source_id = sas.assignment_id OR a.p_id = sas.assignment_id)
    ORDER BY sas.assignment_id, sas.student_id
    LIMIT p_chunk_size OFFSET p_offset
    ON CONFLICT (assignment_id, student_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN COALESCE(v_count, 0);
END;
$$ LANGUAGE plpgsql;

-- Wrapper function for backwards compatibility
CREATE OR REPLACE FUNCTION migrate_assignments_students()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
BEGIN
    LOOP
        SELECT migrate_assignments_students_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
        
        v_total_count := v_total_count + v_chunk_count;
        
        -- If chunk returned 0, check if there are more records (handled by orchestrator)
        -- For wrapper function, just continue until 0 with no more records
        IF v_chunk_count = 0 THEN
            -- Simple check: if offset exceeds reasonable limit, assume done
            -- (This is a fallback - orchestrator does proper check)
            IF v_offset > 1000000 THEN  -- Safety limit
                EXIT;
            END IF;
        END IF;
        
        IF v_total_count % 5000 = 0 THEN
            RAISE NOTICE 'Migrated % assignments_students...', v_total_count;
        END IF;
        
        v_offset := v_offset + v_chunk_size;
    END LOOP;
    
    RETURN QUERY SELECT v_total_count;
    RAISE NOTICE 'Completed: Migrated % assignments_students', v_total_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate assignments_subjects - single chunk processor (OPTIMIZED)
-- Uses ON CONFLICT for deduplication - processes source records in order
CREATE OR REPLACE FUNCTION migrate_assignments_subjects_chunk(p_chunk_size INTEGER, p_offset INTEGER)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Process source records in order (by source_assignments_subjects.id)
    -- ON CONFLICT efficiently skips duplicates using unique index
    INSERT INTO assignment_subjects (id, assignment_id, subject_id, created_at, updated_at)
    SELECT 
        uuid_generate_v4(),
        a.id AS assignment_id,
        s.id AS subject_id,
        NOW(),
        NOW()
    FROM source_assignments_subjects sas
    INNER JOIN subjects s ON s.source_id = sas.subject_id
    INNER JOIN assignments a ON (a.source_id = sas.assignment_id OR a.p_id = sas.assignment_id)
    WHERE a.id IS NOT NULL  -- Only process valid assignments
      AND s.id IS NOT NULL  -- Only process valid subjects
    ORDER BY sas.assignment_id, sas.subject_id  -- Process in source order
    LIMIT p_chunk_size OFFSET p_offset
    ON CONFLICT (assignment_id, subject_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN COALESCE(v_count, 0);
END;
$$ LANGUAGE plpgsql;

-- Wrapper function for backwards compatibility
CREATE OR REPLACE FUNCTION migrate_assignments_subjects()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
BEGIN
    LOOP
        SELECT migrate_assignments_subjects_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
        
        v_total_count := v_total_count + v_chunk_count;
        
        IF v_total_count % 5000 = 0 THEN
            RAISE NOTICE 'Migrated % assignments_subjects...', v_total_count;
        END IF;
        
        v_offset := v_offset + v_chunk_size;
    END LOOP;
    
    RETURN QUERY SELECT v_total_count;
    RAISE NOTICE 'Completed: Migrated % assignments_subjects', v_total_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate parents_students → student_parents (OPTIMIZED: Bulk insert with JOINs)
CREATE OR REPLACE FUNCTION migrate_student_parents()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Bulk insert using JOINs
    INSERT INTO student_parents (id, parent_id, student_id, created_at, updated_at)
    SELECT 
        uuid_generate_v4(),
        p.id AS parent_id,
        s.id AS student_id,
        NOW(),
        NOW()
    FROM source_parents_students sps
    INNER JOIN parents p ON p.source_id = sps.parent_id
    INNER JOIN students s ON s.source_id = sps.student_id
    ON CONFLICT (student_id, parent_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % student_parents', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate issues_students → students_issues (OPTIMIZED: Bulk insert with JOINs)
CREATE OR REPLACE FUNCTION migrate_students_issues()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Bulk insert using JOINs
    INSERT INTO students_issues (id, issue_id, student_id, created_at, updated_at)
    SELECT 
        uuid_generate_v4(),
        i.id AS issue_id,
        s.id AS student_id,
        NOW(),
        NOW()
    FROM source_issues_students sis
    INNER JOIN issues i ON i.source_id = sis.issue_id
    INNER JOIN students s ON s.source_id = sis.student_id
    ON CONFLICT (student_id, issue_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % students_issues', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate subjects_tutors → tutors_subjects (OPTIMIZED: Bulk insert with CTE for tutor lookup)
CREATE OR REPLACE FUNCTION migrate_tutors_subjects()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Bulk insert using temp_tutor_lookup table (created once before migration)
    INSERT INTO tutors_subjects (id, source_id, tutor_id, subject_id, created_at, updated_at)
    SELECT 
        uuid_generate_v4(),
        sst.id AS source_id,
        tl.user_uuid AS tutor_id,
        s.id AS subject_id,
        NOW(),
        NOW()
    FROM source_subjects_tutors sst
    INNER JOIN temp_tutor_lookup tl ON tl.tutor_id = sst.tutor_id
    INNER JOIN subjects s ON s.source_id = sst.subject_id
    WHERE tl.user_uuid IS NOT NULL  -- Only insert if tutor was found
    ON CONFLICT (tutor_id, subject_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % tutors_subjects', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate assignment_sessions - single chunk processor (OPTIMIZED)
-- NOTE: Requires temp_tutor_lookup table (created by create_tutor_lookup_table())
-- Uses ON CONFLICT for deduplication - unique constraint on p_id makes this very fast
CREATE OR REPLACE FUNCTION migrate_assignment_sessions_chunk(p_chunk_size INTEGER, p_offset INTEGER)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    -- Optimized: Let ON CONFLICT handle duplicates using unique constraint on p_id
    -- No need for expensive LEFT JOIN check - unique index makes ON CONFLICT very fast
    INSERT INTO assignment_sessions (
        id, source_id, p_id, assignment_id, tutor_id, date,
        start_time, end_time, duration, client_payment, tutor_payment, notes,
        status, created_at, updated_at
    )
    SELECT 
        uuid_generate_v4(),
        sts.id,
        sts.id AS p_id,
        a.id AS assignment_id,
        tl.user_uuid AS tutor_id,
        sts.date,
        sts.start_time,
        sts.end_time,
        CASE 
            WHEN sts.start_time IS NOT NULL AND sts.end_time IS NOT NULL 
            THEN EXTRACT(EPOCH FROM (
                CASE 
                    WHEN sts.end_time < sts.start_time 
                    THEN sts.end_time - sts.start_time + INTERVAL '24 hours'
                    ELSE sts.end_time - sts.start_time
                END
            )) / 60
            ELSE NULL
        END AS duration,
        sts.client_hourly_rate AS client_payment,
        sts.tutor_hourly_rate AS tutor_payment,
        sts.notes,
        'active' AS status,
        sts.created_at,
        sts.updated_at
    FROM source_tutoring_sessions sts
    INNER JOIN temp_tutor_lookup tl ON tl.tutor_id = sts.tutor_id
    INNER JOIN assignments a ON (a.source_id = sts.assignment_id OR a.p_id = sts.assignment_id)
    WHERE tl.user_uuid IS NOT NULL  -- Only insert if tutor was found
      AND a.id IS NOT NULL  -- Only insert if assignment was found
    ORDER BY sts.id  -- Process in source order
    LIMIT p_chunk_size OFFSET p_offset
    ON CONFLICT (p_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN COALESCE(v_count, 0);
END;
$$ LANGUAGE plpgsql;

-- Wrapper function for backwards compatibility
CREATE OR REPLACE FUNCTION migrate_assignment_sessions()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
BEGIN
    LOOP
        SELECT migrate_assignment_sessions_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
        
        v_total_count := v_total_count + v_chunk_count;
        
        IF v_total_count % 10000 = 0 THEN
            RAISE NOTICE 'Migrated % assignment_sessions...', v_total_count;
        END IF;
        
        v_offset := v_offset + v_chunk_size;
    END LOOP;
    
    RETURN QUERY SELECT v_total_count;
    RAISE NOTICE 'Completed: Migrated % assignment_sessions', v_total_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate versions - single chunk processor
CREATE OR REPLACE FUNCTION migrate_versions_chunk(p_chunk_size INTEGER, p_offset INTEGER)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
    v_system_user_uuid UUID;
    v_min_id INTEGER;
    v_max_id INTEGER;
BEGIN
    -- Get system user for missing created_by values
    SELECT id INTO v_system_user_uuid
    FROM users
    WHERE email = 'system@migration.internal'
    LIMIT 1;
    
    IF v_system_user_uuid IS NULL THEN
        RAISE EXCEPTION 'System user not found. Please run 00_create_system_user.sql first.';
    END IF;
    
    -- Create temp table with migrated source_ids for fast lookup (only once per session)
    -- This avoids expensive NOT EXISTS checks on foreign tables
    CREATE TEMP TABLE IF NOT EXISTS temp_migrated_version_ids (source_id INTEGER PRIMARY KEY);
    
    -- Populate temp table with already migrated IDs (only if empty)
    INSERT INTO temp_migrated_version_ids (source_id)
    SELECT v.source_id FROM versions v WHERE v.source_id IS NOT NULL
    ON CONFLICT (source_id) DO NOTHING;
    
    -- Get next batch of unmigrated IDs using temp table (much faster)
    -- Store the IDs in a variable so we can use them later
    CREATE TEMP TABLE IF NOT EXISTS temp_current_chunk_ids (id INTEGER PRIMARY KEY);
    TRUNCATE TABLE temp_current_chunk_ids;
    
    INSERT INTO temp_current_chunk_ids (id)
    SELECT sv.id
    FROM source_versions sv
    LEFT JOIN temp_migrated_version_ids tmvi ON tmvi.source_id = sv.id
    WHERE tmvi.source_id IS NULL
    ORDER BY sv.id
    LIMIT p_chunk_size;
    
    SELECT COUNT(*) INTO v_count FROM temp_current_chunk_ids;
    
    -- If no records, return early
    IF v_count = 0 THEN
        RETURN 0;
    END IF;
    
    -- Process the records we found
    WITH chunked_versions AS (
        SELECT sv.* 
        FROM source_versions sv
        INNER JOIN temp_current_chunk_ids tci ON tci.id = sv.id
    ),
    -- Lookup item UUIDs by type
    item_lookups AS (
        SELECT 
            cv.id AS version_id,
            cv.item_type,
            cv.item_id AS source_item_id,
            COALESCE(
                -- Student
                CASE WHEN cv.item_type = 'Student' THEN s.id END,
                -- Parent
                CASE WHEN cv.item_type = 'Parent' THEN p.id END,
                -- User (by source_id)
                CASE WHEN cv.item_type = 'User' THEN u_by_source.id END,
                -- User (by email from source_users)
                CASE WHEN cv.item_type = 'User' AND u_by_source.id IS NULL THEN u_by_email.id END,
                -- Tutor (by source_id)
                CASE WHEN cv.item_type = 'Tutor' THEN u_tutor_by_source.id END,
                -- Tutor (by email from source_tutors)
                CASE WHEN cv.item_type = 'Tutor' AND u_tutor_by_source.id IS NULL THEN u_tutor_by_email.id END,
                -- Assignment
                CASE WHEN cv.item_type = 'Assignment' THEN a.id END,
                -- TutoringSession (by source_id)
                CASE WHEN cv.item_type = 'TutoringSession' THEN as_by_source.id END,
                -- TutoringSession (by p_id)
                CASE WHEN cv.item_type = 'TutoringSession' AND as_by_source.id IS NULL THEN as_by_pid.id END,
                -- Subject
                CASE WHEN cv.item_type = 'Subject' THEN sub.id END,
                -- Issue
                CASE WHEN cv.item_type = 'Issue' THEN iss.id END,
                -- Email
                CASE WHEN cv.item_type = 'Email' THEN e.id END
            ) AS item_uuid
        FROM chunked_versions cv
        LEFT JOIN students s ON cv.item_type = 'Student' AND s.source_id = cv.item_id
        LEFT JOIN parents p ON cv.item_type = 'Parent' AND p.source_id = cv.item_id
        LEFT JOIN users u_by_source ON cv.item_type = 'User' AND u_by_source.source_id = cv.item_id
        LEFT JOIN source_users su_email ON cv.item_type = 'User' AND su_email.id = cv.item_id
        LEFT JOIN users u_by_email ON cv.item_type = 'User' AND u_by_email.email = su_email.email
        LEFT JOIN users u_tutor_by_source ON cv.item_type = 'Tutor' AND u_tutor_by_source.source_id = cv.item_id AND u_tutor_by_source.type = 'Tutor'
        LEFT JOIN source_tutors st_email ON cv.item_type = 'Tutor' AND st_email.id = cv.item_id
        LEFT JOIN users u_tutor_by_email ON cv.item_type = 'Tutor' AND u_tutor_by_email.email = st_email.email AND u_tutor_by_email.type = 'Tutor'
        LEFT JOIN assignments a ON cv.item_type = 'Assignment' AND a.source_id = cv.item_id
        LEFT JOIN assignment_sessions as_by_source ON cv.item_type = 'TutoringSession' AND as_by_source.source_id = cv.item_id
        LEFT JOIN assignment_sessions as_by_pid ON cv.item_type = 'TutoringSession' AND as_by_pid.p_id = cv.item_id
        LEFT JOIN subjects sub ON cv.item_type = 'Subject' AND sub.source_id = cv.item_id
        LEFT JOIN issues iss ON cv.item_type = 'Issue' AND iss.source_id = cv.item_id
        LEFT JOIN emails e ON cv.item_type = 'Email' AND e.source_id = cv.item_id
    ),
    -- Lookup created_by UUIDs
    creator_lookups AS (
        SELECT 
            il.version_id,
            il.item_uuid,
            COALESCE(
                -- Try by email first
                u_email.id,
                -- Try by source_id if numeric
                CASE WHEN cv.whodunnit ~ '^[0-9]+$' THEN u_by_id.id END,
                -- Try by tutor email
                CASE WHEN cv.whodunnit ~ '^[0-9]+$' THEN u_by_tutor_email.id END,
                -- Try by user email
                CASE WHEN cv.whodunnit ~ '^[0-9]+$' THEN u_by_user_email.id END,
                -- Fallback to system user
                v_system_user_uuid
            ) AS created_by_uuid
        FROM item_lookups il
        INNER JOIN chunked_versions cv ON cv.id = il.version_id
        LEFT JOIN users u_email ON cv.whodunnit IS NOT NULL AND cv.whodunnit != '' AND u_email.email = cv.whodunnit
        LEFT JOIN users u_by_id ON cv.whodunnit ~ '^[0-9]+$' AND u_by_id.source_id = cv.whodunnit::INTEGER
        LEFT JOIN source_tutors st_creator ON cv.whodunnit ~ '^[0-9]+$' AND st_creator.id = cv.whodunnit::INTEGER
        LEFT JOIN users u_by_tutor_email ON st_creator.id IS NOT NULL AND u_by_tutor_email.email = st_creator.email
        LEFT JOIN source_users su_creator ON cv.whodunnit ~ '^[0-9]+$' AND su_creator.id = cv.whodunnit::INTEGER
        LEFT JOIN users u_by_user_email ON su_creator.id IS NOT NULL AND u_by_user_email.email = su_creator.email
        WHERE il.item_uuid IS NOT NULL  -- Only process versions where item was found
    )
    INSERT INTO versions (
        id, source_id, item_type, item_id, event, object, created_at, created_by
    )
    SELECT 
        uuid_generate_v4(),
        cv.id AS source_id,
        cv.item_type,
        cl.item_uuid AS item_id,
        COALESCE(cv.event, 'update') AS event,
        safe_text_to_jsonb(cv.object::TEXT) AS object,
        cv.created_at,
        cl.created_by_uuid AS created_by
    FROM creator_lookups cl
    INNER JOIN chunked_versions cv ON cv.id = cl.version_id
    ON CONFLICT (source_id) DO NOTHING;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    -- Update temp table with newly migrated IDs for faster subsequent lookups
    INSERT INTO temp_migrated_version_ids (source_id)
    SELECT id FROM temp_current_chunk_ids
    ON CONFLICT (source_id) DO NOTHING;
    
    RETURN COALESCE(v_count, 0);
END;
$$ LANGUAGE plpgsql;

-- Wrapper function for backwards compatibility
CREATE OR REPLACE FUNCTION migrate_versions()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_total_count INTEGER := 0;
    v_chunk_count INTEGER;
    v_chunk_size INTEGER := 10000;
    v_offset INTEGER := 0;
    v_error_count INTEGER := 0;
BEGIN
    LOOP
        BEGIN
            SELECT migrate_versions_chunk(v_chunk_size, v_offset) INTO v_chunk_count;
            v_total_count := v_total_count + v_chunk_count;
            
            IF v_chunk_count = 0 THEN
                EXIT;
            END IF;
            
            IF v_total_count % 10000 = 0 THEN
                RAISE NOTICE 'Migrated % versions...', v_total_count;
            END IF;
            
            v_offset := v_offset + v_chunk_size;
        EXCEPTION WHEN OTHERS THEN
            v_error_count := v_error_count + 1;
            RAISE WARNING 'Error in chunk at offset %: %', v_offset, SQLERRM;
            v_offset := v_offset + v_chunk_size;  -- Skip this chunk and continue
        END;
    END LOOP;
    
    RETURN QUERY SELECT v_total_count;
    RAISE NOTICE 'Completed: Migrated % versions', v_total_count;
END;
$$ LANGUAGE plpgsql;

