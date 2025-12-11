-- ============================================
-- Migration Functions
-- Run this on DESTINATION database (cardinal-db)
-- Each function migrates one table with transformations
-- ============================================

-- ============================================
-- Simple Tables
-- ============================================

-- Migrate subjects
CREATE OR REPLACE FUNCTION migrate_subjects()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_subjects
        ORDER BY id
    LOOP
        -- Check if record already exists (by source_id or name) before inserting
        IF NOT EXISTS (
            SELECT 1 FROM subjects 
            WHERE source_id = v_record.id OR name = v_record.name
        ) THEN
            INSERT INTO subjects (
                id, source_id, name, created_at, updated_at
            ) VALUES (
                uuid_generate_v4(),
                v_record.id,
                v_record.name,
                v_record.created_at,
                v_record.updated_at
            );
            v_count := v_count + 1;
        END IF;
        
        -- Log progress every 100 records
        IF v_count % 100 = 0 THEN
            RAISE NOTICE 'Migrated % subjects...', v_count;
        END IF;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % subjects', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate emails
CREATE OR REPLACE FUNCTION migrate_emails()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_emails
        ORDER BY id
    LOOP
        -- Check if record already exists before inserting
        IF NOT EXISTS (
            SELECT 1 FROM emails WHERE source_id = v_record.id
        ) THEN
            INSERT INTO emails (
                id, source_id, recipients, subject, body, source,
                created_at, updated_at
            ) VALUES (
                uuid_generate_v4(),
                v_record.id,
                v_record.recipients,
                v_record.subject,
                v_record.body,
                v_record.source,
                v_record.created_at,
                v_record.updated_at
            );
            v_count := v_count + 1;
        END IF;
        
        IF v_count % 1000 = 0 THEN
            RAISE NOTICE 'Migrated % emails...', v_count;
        END IF;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % emails', v_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Medium Complexity Tables
-- ============================================

-- Migrate students
CREATE OR REPLACE FUNCTION migrate_students()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_gender VARCHAR(20);
    v_status VARCHAR(20);
BEGIN
    FOR v_record IN 
        SELECT * FROM source_students
        ORDER BY id
    LOOP
        -- Normalize gender to match CHECK constraint: 'male','female','other','prefer_not_to_say'
        v_gender := COALESCE(v_record.gender, '');
        v_gender := LOWER(TRIM(v_gender));
        IF v_gender IN ('male', 'm', 'man') THEN
            v_gender := 'male';
        ELSIF v_gender IN ('female', 'f', 'woman', 'women') THEN
            v_gender := 'female';
        ELSIF v_gender IN ('other', 'non-binary', 'nonbinary', 'nb') THEN
            v_gender := 'other';
        ELSE
            v_gender := 'prefer_not_to_say';
        END IF;
        
        -- Normalize status to match CHECK constraint: 'active','inactive','prospective'
        v_status := COALESCE(v_record.status, '');
        v_status := LOWER(TRIM(v_status));
        IF v_status IN ('active', 'act', 'current') THEN
            v_status := 'active';
        ELSIF v_status IN ('inactive', 'inact', 'disabled') THEN
            v_status := 'inactive';
        ELSIF v_status IN ('prospective', 'prospect', 'pending') THEN
            v_status := 'prospective';
        ELSE
            v_status := 'active';  -- Default to active
        END IF;
        
        -- Check if record already exists (by source_id or email) before inserting
        IF NOT EXISTS (
            SELECT 1 FROM students 
            WHERE source_id = v_record.id OR email = v_record.email
        ) THEN
            INSERT INTO students (
                id, source_id, email, first_name, last_name,
                street, city, state, zip, school, grade,
                gender, notes, mobile_phone, home_phone,
                date_of_birth, graduation_year, status, created_at, updated_at
            ) VALUES (
                uuid_generate_v4(),
                v_record.id,
                v_record.email,
                v_record.first_name,
                v_record.last_name,
                v_record.street,
                v_record.city,
                v_record.state,
                SUBSTRING(COALESCE(v_record.zip, ''), 1, 20),  -- Truncate to 20 chars
                v_record.school,
                v_record.grade,
                v_gender,  -- Use normalized gender value
                v_record.notes,
                SUBSTRING(COALESCE(v_record.mobile_phone, ''), 1, 20),  -- Truncate to 20 chars
                SUBSTRING(COALESCE(v_record.home_phone, ''), 1, 20),  -- Truncate to 20 chars
                v_record.date_of_birth,  -- Map date_of_birth from source
                NULL,  -- graduation_year: can be calculated from date_of_birth if needed
                v_status,  -- Use normalized status value
                v_record.created_at,
                v_record.updated_at
            );
            v_count := v_count + 1;
        END IF;
        
        IF v_count % 500 = 0 THEN
            RAISE NOTICE 'Migrated % students...', v_count;
        END IF;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % students', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate parents
CREATE OR REPLACE FUNCTION migrate_parents()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_parents
        ORDER BY id
    LOOP
        -- Check if record already exists (by source_id or email) before inserting
        IF NOT EXISTS (
            SELECT 1 FROM parents 
            WHERE source_id = v_record.id OR email = v_record.email
        ) THEN
            INSERT INTO parents (
                id, source_id, email, first_name, last_name,
                street, city, state, zip, mobile_phone,
                home_phone, work_phone, created_at, updated_at
            ) VALUES (
                uuid_generate_v4(),
                v_record.id,
                v_record.email,
                v_record.first_name,
                v_record.last_name,
                v_record.street,
                v_record.city,
                v_record.state,
                SUBSTRING(COALESCE(v_record.zip, ''), 1, 20),  -- Truncate to 20 chars
                SUBSTRING(COALESCE(v_record.mobile_phone, ''), 1, 20),  -- Truncate to 20 chars
                SUBSTRING(COALESCE(v_record.home_phone, ''), 1, 20),  -- Truncate to 20 chars
                SUBSTRING(COALESCE(v_record.work_phone, ''), 1, 20),  -- Truncate to 20 chars
                v_record.created_at,
                v_record.updated_at
            );
            v_count := v_count + 1;
        END IF;
        
        IF v_count % 500 = 0 THEN
            RAISE NOTICE 'Migrated % parents...', v_count;
        END IF;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % parents', v_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Complex Tables
-- ============================================

-- Migrate issues (with category normalization)
CREATE OR REPLACE FUNCTION migrate_issues()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_category_id UUID;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_issues
        ORDER BY id
    LOOP
        -- Get or create category
        v_category_id := get_or_create_category(v_record.category);
        
        -- Check if record already exists before inserting
        IF NOT EXISTS (
            SELECT 1 FROM issues WHERE source_id = v_record.id
        ) THEN
            INSERT INTO issues (
                id, source_id, title, description, category_id,
                created_at, updated_at
            ) VALUES (
                uuid_generate_v4(),
                v_record.id,
                v_record.title,
                v_record.description,
                v_category_id,
                v_record.created_at,
                v_record.updated_at
            );
            v_count := v_count + 1;
        END IF;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % issues', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate users (from source_users + source_tutors)
-- This splits tutors into users + user_details
CREATE OR REPLACE FUNCTION migrate_users()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_user_id UUID;
    v_role VARCHAR;
    v_password VARCHAR;
    v_source_id INTEGER;
BEGIN
    -- First, migrate regular users from source_users
    FOR v_record IN 
        SELECT * FROM source_users
        ORDER BY id
    LOOP
        -- Map role to type (valid types: 'Admin', 'Reader', 'Connect', 'Tutor', 'Billing')
        v_role := COALESCE(v_record.role, '');
        -- Normalize and map roles
        IF v_role = '' THEN
            -- NULL or empty role → Billing
            v_role := 'Billing';
        ELSIF LOWER(v_role) = 'admin' THEN
            v_role := 'Admin';
        ELSIF LOWER(v_role) = 'reader' THEN
            v_role := 'Reader';
        ELSIF LOWER(v_role) = 'connect' THEN
            v_role := 'Connect';
        ELSIF LOWER(v_role) = 'manager' THEN
            -- manager → Reader
            v_role := 'Reader';
        ELSIF LOWER(v_role) = 'tutor' THEN
            -- Skip tutors here, they're handled separately below
            CONTINUE;
        ELSE
            -- Default to 'Billing' for unknown roles
            v_role := 'Billing';
        END IF;
        
        -- Check if user already exists (by source_id or email)
        IF NOT EXISTS (
            SELECT 1 FROM users 
            WHERE source_id = v_record.id OR email = v_record.email
        ) THEN
            INSERT INTO users (
                id, source_id, email, password_hash, first_name, last_name,
                type, status, sign_in_count, current_sign_in_at,
                last_sign_in_at, current_sign_in_ip, last_sign_in_ip,
                reset_token, reset_token_expiry, created_at, updated_at
            ) VALUES (
                uuid_generate_v4(),
                v_record.id,
                v_record.email,
                v_record.encrypted_password,
                COALESCE(v_record.first_name, ''),
                COALESCE(v_record.last_name, ''),
                v_role,
                COALESCE(v_record.status, 'active'),
                COALESCE(v_record.sign_in_count, 0),
                v_record.current_sign_in_at,
                v_record.last_sign_in_at,
                v_record.current_sign_in_ip,
                v_record.last_sign_in_ip,
                v_record.reset_password_token,
                v_record.reset_password_sent_at,
                v_record.created_at,
                v_record.updated_at
            );
            v_count := v_count + 1;
        END IF;
    END LOOP;
    
    -- Then, migrate tutors (create users + user_details)
    FOR v_record IN 
        SELECT * FROM source_tutors
        ORDER BY id
    LOOP
        BEGIN
            -- Set role for tutors
            v_role := 'Tutor';
            
            -- Validate required fields
            IF v_record.email IS NULL OR v_record.email = '' THEN
                RAISE WARNING 'Skipping tutor %: email is NULL or empty', v_record.id;
                CONTINUE;
            END IF;
            
            -- Get password from linked user if exists
            SELECT u.encrypted_password INTO v_password
            FROM source_users u
            WHERE u.id = v_record.user_id
            LIMIT 1;
            
            -- First, check if user already exists by user_id (from source_users migration)
            -- This is the primary case: tutor is linked to a user
            IF v_record.user_id IS NOT NULL THEN
                SELECT id INTO v_user_id
                FROM users
                WHERE source_id = v_record.user_id
                LIMIT 1;
            END IF;
            
            -- If not found by user_id, check by email (tutor might have same email as existing user)
            IF v_user_id IS NULL THEN
                SELECT id INTO v_user_id
                FROM users
                WHERE email = v_record.email
                LIMIT 1;
            END IF;
            
            -- Determine source_id: use user_id if tutor is linked to a user, otherwise use tutor's id
            -- This ensures assignments/assignment_sessions can find the user by tutor_id lookup
            v_source_id := COALESCE(v_record.user_id, v_record.id);
            
            -- Create user record if doesn't exist
            IF v_user_id IS NULL THEN
                BEGIN
                    -- No user exists, create new user with appropriate source_id
                    INSERT INTO users (
                        id, source_id, email, password_hash, first_name, last_name,
                        type, status, created_at, updated_at
                    ) VALUES (
                        uuid_generate_v4(),
                        v_source_id,  -- Use user_id if linked, otherwise tutor's id
                        v_record.email,
                        COALESCE(v_password, ''),  -- Empty if no linked user
                        COALESCE(v_record.first_name, ''),
                        COALESCE(v_record.last_name, ''),
                        v_role,
                        'active',
                        v_record.created_at,
                        v_record.updated_at
                    )
                    RETURNING id INTO v_user_id;
                EXCEPTION WHEN OTHERS THEN
                    RAISE WARNING 'Failed to create user for tutor % (email=%): %', 
                        v_record.id, v_record.email, SQLERRM;
                    CONTINUE;  -- Skip this tutor
                END;
            ELSE
                -- User already exists by source_id or email (from source_users)
                -- Use the existing user - don't update anything
                -- The email-based lookup in migrate_assignments/migrate_assignment_sessions will find this user
            END IF;
            
            -- Create user_details for tutor
            -- Check if user_details already exists for this user
            IF NOT EXISTS (
                SELECT 1 FROM user_details WHERE user_id = v_user_id
            ) THEN
                BEGIN
                    INSERT INTO user_details (
                        id, user_id, secondary_email, mobile_phone,
                        street, city, state, zip, high_school,
                        undergrad_university, major, minor,
                        hourly_rate, created_at, updated_at
                    ) VALUES (
                        uuid_generate_v4(),
                        v_user_id,
                        v_record.secondary_email,
                        v_record.mobile_phone,
                        v_record.street,
                        v_record.city,
                        v_record.state,
                        v_record.zip,
                        v_record.high_school,
                        v_record.undergrad_university,
                        v_record.major,
                        v_record.minor,
                        v_record.default_hourly_rate,
                        v_record.created_at,
                        v_record.updated_at
                    );
                EXCEPTION WHEN OTHERS THEN
                    RAISE WARNING 'Failed to create user_details for tutor % (user_id=%): %', 
                        v_record.id, v_user_id, SQLERRM;
                    -- Continue even if user_details fails - user record is created
                END;
            END IF;
            
            v_count := v_count + 1;
            
        EXCEPTION WHEN OTHERS THEN
            RAISE WARNING 'Failed to migrate tutor % (email=%): %', 
                v_record.id, COALESCE(v_record.email, 'NULL'), SQLERRM;
        END;
        
        IF v_count % 100 = 0 THEN
            RAISE NOTICE 'Migrated % users/tutors...', v_count;
        END IF;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % users (including tutors) (% total processed)', v_count, 
        (SELECT COUNT(*) FROM source_users) + (SELECT COUNT(*) FROM source_tutors);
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
    
    -- Now, populate user_roles based on users.type (including NULL type users)
    -- NULL type users should have been mapped to 'Billing' in migrate_users()
    FOR v_user_record IN 
        SELECT id, COALESCE(type, 'Billing') AS type FROM users
        ORDER BY id
    LOOP
        -- Get role_id for this user's type
        SELECT id INTO v_role_id
        FROM roles
        WHERE name = v_user_record.type
        LIMIT 1;
        
        -- Only insert if role exists and user_roles entry doesn't exist
        IF v_role_id IS NOT NULL THEN
            IF NOT EXISTS (
                SELECT 1 FROM user_roles 
                WHERE user_id = v_user_record.id 
                  AND role_id = v_role_id
            ) THEN
                INSERT INTO user_roles (
                    id, user_id, role_id, created_at, updated_at
                ) VALUES (
                    uuid_generate_v4(),
                    v_user_record.id,
                    v_role_id,
                    NOW(),
                    NOW()
                );
                v_count := v_count + 1;
            END IF;
        ELSE
            RAISE WARNING 'Role not found for type: % (user_id: %)', 
                v_user_record.type, v_user_record.id;
        END IF;
        
        IF v_count % 100 = 0 THEN
            RAISE NOTICE 'Migrated % user_roles...', v_count;
        END IF;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % user_roles', v_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate assignments
CREATE OR REPLACE FUNCTION migrate_assignments()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_tutor_uuid UUID;
    v_error_count INTEGER := 0;
    v_tutor_exists_in_source BOOLEAN := FALSE;
    v_tutor_email VARCHAR;
    v_user_email VARCHAR;
    v_tutor_user_id INTEGER;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_assignments
        ORDER BY id
    LOOP
        BEGIN
            -- First, check if tutor exists in source (for better diagnostics)
            SELECT EXISTS (
                SELECT 1 FROM source_users WHERE id = v_record.tutor_id
                UNION ALL
                SELECT 1 FROM source_tutors WHERE id = v_record.tutor_id
            ) INTO v_tutor_exists_in_source;
            
            -- Lookup tutor UUID - check both source_tutors and source_users
            -- Since assignments reference tutor_id, we need to check both tables
            v_tutor_uuid := NULL;
            
            -- First, check if tutor_id exists in source_tutors and has a user_id
            -- If tutor has user_id, the user's source_id will be the user_id, not the tutor's id
            BEGIN
                SELECT user_id INTO v_tutor_user_id
                FROM source_tutors
                WHERE id = v_record.tutor_id
                LIMIT 1;
                
                -- If tutor has a user_id, look up user by that user_id as source_id
                IF v_tutor_user_id IS NOT NULL THEN
                    BEGIN
                        v_tutor_uuid := lookup_uuid_by_source_id('users', v_tutor_user_id);
                    EXCEPTION WHEN OTHERS THEN
                        NULL;
                    END;
                END IF;
            EXCEPTION WHEN OTHERS THEN
                NULL;
            END;
            
            -- If not found via user_id, try direct lookup by source_id (in case tutor was migrated with tutor_id as source_id)
            IF v_tutor_uuid IS NULL THEN
                BEGIN
                    v_tutor_uuid := lookup_uuid_by_source_id('users', v_record.tutor_id);
                EXCEPTION WHEN OTHERS THEN
                    -- Not found by source_id, continue to check by email
                    NULL;
                END;
            END IF;
            
            -- If not found by source_id, check source_tutors and find user by email
            IF v_tutor_uuid IS NULL THEN
                BEGIN
                    -- Check if tutor_id exists in source_tutors
                    SELECT email INTO v_tutor_email
                    FROM source_tutors
                    WHERE id = v_record.tutor_id
                    LIMIT 1;
                    
                    -- If found in source_tutors, find user by email
                    IF v_tutor_email IS NOT NULL THEN
                        SELECT id INTO v_tutor_uuid
                        FROM users
                        WHERE email = v_tutor_email
                        LIMIT 1;
                    END IF;
                EXCEPTION WHEN OTHERS THEN
                    NULL;
                END;
            END IF;
            
            -- If still not found, check source_users and find user by email
            IF v_tutor_uuid IS NULL THEN
                BEGIN
                    -- Check if tutor_id exists in source_users
                    SELECT email INTO v_user_email
                    FROM source_users
                    WHERE id = v_record.tutor_id
                    LIMIT 1;
                    
                    -- If found in source_users, find user by email
                    IF v_user_email IS NOT NULL THEN
                        SELECT id INTO v_tutor_uuid
                        FROM users
                        WHERE email = v_user_email
                        LIMIT 1;
                    END IF;
                EXCEPTION WHEN OTHERS THEN
                    NULL;
                END;
            END IF;
            
            -- If still not found, log error and skip
            IF v_tutor_uuid IS NULL THEN
                v_error_count := v_error_count + 1;
                IF v_tutor_exists_in_source THEN
                    RAISE WARNING 'Failed to migrate assignment % (tutor_id=%): Tutor exists in source but not migrated to destination', 
                        v_record.id, v_record.tutor_id;
                ELSE
                    RAISE WARNING 'Failed to migrate assignment % (tutor_id=%): Tutor does not exist in source database', 
                        v_record.id, v_record.tutor_id;
                END IF;
                CONTINUE;  -- Skip this assignment
            END IF;
            
            -- Check if record already exists before inserting
            IF NOT EXISTS (
                SELECT 1 FROM assignments WHERE source_id = v_record.id OR p_id = v_record.id
            ) THEN
                INSERT INTO assignments (
                    id, source_id, p_id, title, tutor_id, client_rate, tutor_rate,
                    status, created_at, updated_at
                ) VALUES (
                    uuid_generate_v4(),
                    v_record.id,
                    v_record.id,  -- Map source_id → p_id
                    NULL,  -- title: source doesn't have this field
                    v_tutor_uuid,
                    v_record.client_rate,
                    v_record.tutor_rate,
                    COALESCE(v_record.status, 'active'),
                    v_record.created_at,
                    v_record.updated_at
                );
                v_count := v_count + 1;
            END IF;
            
        EXCEPTION WHEN OTHERS THEN
            -- Log error but continue
            v_error_count := v_error_count + 1;
            RAISE WARNING 'Failed to migrate assignment % (tutor_id=%): %', 
                v_record.id, v_record.tutor_id, SQLERRM;
        END;
        
        IF v_count % 1000 = 0 THEN
            RAISE NOTICE 'Migrated % assignments (%, errors)...', v_count, v_error_count;
        END IF;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % assignments (% errors)', v_count, v_error_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Junction Tables
-- ============================================

-- Migrate students_subjects
CREATE OR REPLACE FUNCTION migrate_students_subjects()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_student_uuid UUID;
    v_subject_uuid UUID;
    v_error_count INTEGER := 0;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_students_subjects
    LOOP
        BEGIN
            v_student_uuid := lookup_uuid_by_source_id('students', v_record.student_id);
            v_subject_uuid := lookup_uuid_by_source_id('subjects', v_record.subject_id);
            
            -- Check if record already exists before inserting
            IF NOT EXISTS (
                SELECT 1 FROM students_subjects 
                WHERE student_id = v_student_uuid AND subject_id = v_subject_uuid
            ) THEN
                INSERT INTO students_subjects (
                    id, student_id, subject_id, created_at, updated_at
                ) VALUES (
                    uuid_generate_v4(),
                    v_student_uuid,
                    v_subject_uuid,
                    NOW(),
                    NOW()
                );
                v_count := v_count + 1;
            END IF;
            
        EXCEPTION WHEN OTHERS THEN
            v_error_count := v_error_count + 1;
            RAISE WARNING 'Failed to migrate students_subjects %-%: %', 
                v_record.student_id, v_record.subject_id, SQLERRM;
        END;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % students_subjects (% errors)', v_count, v_error_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate assignments_students
CREATE OR REPLACE FUNCTION migrate_assignments_students()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_assignment_uuid UUID;
    v_student_uuid UUID;
    v_error_count INTEGER := 0;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_assignments_students
    LOOP
        BEGIN
            v_assignment_uuid := lookup_uuid_by_source_id('assignments', v_record.assignment_id);
            v_student_uuid := lookup_uuid_by_source_id('students', v_record.student_id);
            
            -- Check if record already exists before inserting
            IF NOT EXISTS (
                SELECT 1 FROM assignment_students 
                WHERE assignment_id = v_assignment_uuid AND student_id = v_student_uuid
            ) THEN
                INSERT INTO assignment_students (
                    id, assignment_id, student_id, created_at, updated_at
                ) VALUES (
                    uuid_generate_v4(),
                    v_assignment_uuid,
                    v_student_uuid,
                    NOW(),
                    NOW()
                );
                v_count := v_count + 1;
            END IF;
            
        EXCEPTION WHEN OTHERS THEN
            v_error_count := v_error_count + 1;
            RAISE WARNING 'Failed to migrate assignments_students %-%: %', 
                v_record.assignment_id, v_record.student_id, SQLERRM;
        END;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % assignments_students (% errors)', v_count, v_error_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate assignments_subjects
CREATE OR REPLACE FUNCTION migrate_assignments_subjects()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_assignment_uuid UUID;
    v_subject_uuid UUID;
    v_error_count INTEGER := 0;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_assignments_subjects
    LOOP
        BEGIN
            v_assignment_uuid := lookup_uuid_by_source_id('assignments', v_record.assignment_id);
            v_subject_uuid := lookup_uuid_by_source_id('subjects', v_record.subject_id);
            
            -- Check if record already exists before inserting
            IF NOT EXISTS (
                SELECT 1 FROM assignment_subjects 
                WHERE assignment_id = v_assignment_uuid AND subject_id = v_subject_uuid
            ) THEN
                INSERT INTO assignment_subjects (
                    id, assignment_id, subject_id, created_at, updated_at
                ) VALUES (
                    uuid_generate_v4(),
                    v_assignment_uuid,
                    v_subject_uuid,
                    NOW(),
                    NOW()
                );
                v_count := v_count + 1;
            END IF;
            
        EXCEPTION WHEN OTHERS THEN
            v_error_count := v_error_count + 1;
            RAISE WARNING 'Failed to migrate assignments_subjects %-%: %', 
                v_record.assignment_id, v_record.subject_id, SQLERRM;
        END;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % assignments_subjects (% errors)', v_count, v_error_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate parents_students → student_parents
CREATE OR REPLACE FUNCTION migrate_student_parents()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_parent_uuid UUID;
    v_student_uuid UUID;
    v_error_count INTEGER := 0;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_parents_students
    LOOP
        BEGIN
            v_parent_uuid := lookup_uuid_by_source_id('parents', v_record.parent_id);
            v_student_uuid := lookup_uuid_by_source_id('students', v_record.student_id);
            
            -- Check if record already exists before inserting
            IF NOT EXISTS (
                SELECT 1 FROM student_parents 
                WHERE parent_id = v_parent_uuid AND student_id = v_student_uuid
            ) THEN
                INSERT INTO student_parents (
                    id, parent_id, student_id, created_at, updated_at
                ) VALUES (
                    uuid_generate_v4(),
                    v_parent_uuid,
                    v_student_uuid,
                    NOW(),
                    NOW()
                );
                v_count := v_count + 1;
            END IF;
            
        EXCEPTION WHEN OTHERS THEN
            v_error_count := v_error_count + 1;
            RAISE WARNING 'Failed to migrate student_parents %-%: %', 
                v_record.parent_id, v_record.student_id, SQLERRM;
        END;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % student_parents (% errors)', v_count, v_error_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate issues_students → students_issues
CREATE OR REPLACE FUNCTION migrate_students_issues()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_issue_uuid UUID;
    v_student_uuid UUID;
    v_error_count INTEGER := 0;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_issues_students
    LOOP
        BEGIN
            v_issue_uuid := lookup_uuid_by_source_id('issues', v_record.issue_id);
            v_student_uuid := lookup_uuid_by_source_id('students', v_record.student_id);
            
            -- Check if record already exists before inserting
            IF NOT EXISTS (
                SELECT 1 FROM students_issues 
                WHERE issue_id = v_issue_uuid AND student_id = v_student_uuid
            ) THEN
                INSERT INTO students_issues (
                    id, issue_id, student_id, created_at, updated_at
                ) VALUES (
                    uuid_generate_v4(),
                    v_issue_uuid,
                    v_student_uuid,
                    NOW(),
                    NOW()
                );
                v_count := v_count + 1;
            END IF;
            
        EXCEPTION WHEN OTHERS THEN
            v_error_count := v_error_count + 1;
            RAISE WARNING 'Failed to migrate students_issues %-%: %', 
                v_record.issue_id, v_record.student_id, SQLERRM;
        END;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % students_issues (% errors)', v_count, v_error_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate subjects_tutors → tutors_subjects
CREATE OR REPLACE FUNCTION migrate_tutors_subjects()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_tutor_uuid UUID;
    v_subject_uuid UUID;
    v_error_count INTEGER := 0;
    v_tutor_user_id INTEGER;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_subjects_tutors
    LOOP
        BEGIN
            -- Lookup tutor - check if tutor has user_id first
            v_tutor_uuid := NULL;
            
            -- First, check if tutor_id exists in source_tutors and has a user_id
            BEGIN
                SELECT user_id INTO v_tutor_user_id
                FROM source_tutors
                WHERE id = v_record.tutor_id
                LIMIT 1;
                
                -- If tutor has a user_id, look up user by that user_id as source_id
                IF v_tutor_user_id IS NOT NULL THEN
                    BEGIN
                        v_tutor_uuid := lookup_uuid_by_source_id('users', v_tutor_user_id);
                    EXCEPTION WHEN OTHERS THEN
                        NULL;
                    END;
                END IF;
            EXCEPTION WHEN OTHERS THEN
                NULL;
            END;
            
            -- If not found via user_id, try direct lookup by source_id
            IF v_tutor_uuid IS NULL THEN
                BEGIN
                    v_tutor_uuid := lookup_uuid_by_source_id('users', v_record.tutor_id);
                EXCEPTION WHEN OTHERS THEN
                    v_error_count := v_error_count + 1;
                    RAISE WARNING 'Failed to find tutor % for tutors_subjects: %', 
                        v_record.tutor_id, SQLERRM;
                    CONTINUE;
                END;
            END IF;
            
            v_subject_uuid := lookup_uuid_by_source_id('subjects', v_record.subject_id);
            
            -- Check if record already exists before inserting
            IF NOT EXISTS (
                SELECT 1 FROM tutors_subjects 
                WHERE source_id = v_record.id OR (tutor_id = v_tutor_uuid AND subject_id = v_subject_uuid)
            ) THEN
                INSERT INTO tutors_subjects (
                    id, source_id, tutor_id, subject_id, created_at, updated_at
                ) VALUES (
                    uuid_generate_v4(),
                    v_record.id,  -- source_subjects_tutors has an id column
                    v_tutor_uuid,
                    v_subject_uuid,
                    NOW(),
                    NOW()
                );
                v_count := v_count + 1;
            END IF;
            
        EXCEPTION WHEN OTHERS THEN
            v_error_count := v_error_count + 1;
            RAISE WARNING 'Failed to migrate tutors_subjects %-%: %', 
                v_record.tutor_id, v_record.subject_id, SQLERRM;
        END;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % tutors_subjects (% errors)', v_count, v_error_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate tutoring_sessions → assignment_sessions
CREATE OR REPLACE FUNCTION migrate_assignment_sessions()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_assignment_uuid UUID;
    v_tutor_uuid UUID;
    v_duration INTEGER;
    v_error_count INTEGER := 0;
    v_tutor_email VARCHAR;
    v_user_email VARCHAR;
    v_tutor_user_id INTEGER;
BEGIN
    FOR v_record IN 
        SELECT * FROM source_tutoring_sessions
        ORDER BY id
    LOOP
        BEGIN
            -- Lookup UUIDs (handle lookup failures gracefully)
            BEGIN
                v_assignment_uuid := lookup_uuid_by_source_id('assignments', v_record.assignment_id);
            EXCEPTION WHEN OTHERS THEN
                v_error_count := v_error_count + 1;
                RAISE WARNING 'Failed to find assignment % for session %: %', 
                    v_record.assignment_id, v_record.id, SQLERRM;
                CONTINUE;  -- Skip this record
            END;
            
            -- Lookup tutor UUID - prioritize source_tutors since assignment_sessions reference tutor_id from tutors table
            v_tutor_uuid := NULL;
            
            -- First, check if tutor_id exists in source_tutors and has a user_id
            -- If tutor has user_id, the user's source_id will be the user_id, not the tutor's id
            BEGIN
                SELECT user_id INTO v_tutor_user_id
                FROM source_tutors
                WHERE id = v_record.tutor_id
                LIMIT 1;
                
                -- If tutor has a user_id, look up user by that user_id as source_id
                IF v_tutor_user_id IS NOT NULL THEN
                    BEGIN
                        v_tutor_uuid := lookup_uuid_by_source_id('users', v_tutor_user_id);
                    EXCEPTION WHEN OTHERS THEN
                        NULL;
                    END;
                END IF;
            EXCEPTION WHEN OTHERS THEN
                NULL;
            END;
            
            -- If not found via user_id, check source_tutors and find user by email
            IF v_tutor_uuid IS NULL THEN
                BEGIN
                    SELECT email INTO v_tutor_email
                    FROM source_tutors
                    WHERE id = v_record.tutor_id
                    LIMIT 1;
                    
                    IF v_tutor_email IS NOT NULL THEN
                        SELECT id INTO v_tutor_uuid
                        FROM users
                        WHERE email = v_tutor_email
                        LIMIT 1;
                    END IF;
                EXCEPTION WHEN OTHERS THEN
                    NULL;
                END;
            END IF;
            
            -- If not found via source_tutors, try direct lookup by source_id in users table
            IF v_tutor_uuid IS NULL THEN
                BEGIN
                    v_tutor_uuid := lookup_uuid_by_source_id('users', v_record.tutor_id);
                EXCEPTION WHEN OTHERS THEN
                    -- Not found by source_id, continue to check source_users
                    NULL;
                END;
            END IF;
            
            -- If still not found, check source_users and find user by email
            IF v_tutor_uuid IS NULL THEN
                BEGIN
                    SELECT email INTO v_user_email
                    FROM source_users
                    WHERE id = v_record.tutor_id
                    LIMIT 1;
                    
                    IF v_user_email IS NOT NULL THEN
                        SELECT id INTO v_tutor_uuid
                        FROM users
                        WHERE email = v_user_email
                        LIMIT 1;
                    END IF;
                EXCEPTION WHEN OTHERS THEN
                    NULL;
                END;
            END IF;
            
            -- If still not found, log error and skip
            IF v_tutor_uuid IS NULL THEN
                v_error_count := v_error_count + 1;
                RAISE WARNING 'Failed to find tutor % for session %: Tutor not found in source or destination', 
                    v_record.tutor_id, v_record.id;
                CONTINUE;  -- Skip this record
            END IF;
            
            -- Calculate duration in minutes if possible
            v_duration := NULL;
            IF v_record.start_time IS NOT NULL AND v_record.end_time IS NOT NULL THEN
                v_duration := EXTRACT(EPOCH FROM (v_record.end_time - v_record.start_time)) / 60;
            END IF;
            
            -- Check if record already exists before inserting
            IF NOT EXISTS (
                SELECT 1 FROM assignment_sessions 
                WHERE source_id = v_record.id OR p_id = v_record.id
            ) THEN
                BEGIN
                    INSERT INTO assignment_sessions (
                        id, source_id, p_id, assignment_id, tutor_id, date,
                        start_time, end_time, duration, client_payment, tutor_payment, notes,
                        status, created_at, updated_at
                    ) VALUES (
                        uuid_generate_v4(),
                        v_record.id,
                        v_record.id,  -- Map source_id → p_id
                        v_assignment_uuid,
                        v_tutor_uuid,
                        v_record.date,
                        v_record.start_time,
                        v_record.end_time,
                        v_duration,
                        v_record.client_hourly_rate,  -- Map client_hourly_rate → client_payment
                        v_record.tutor_hourly_rate,  -- Map tutor_hourly_rate → tutor_payment
                        v_record.notes,
                        'active',
                        v_record.created_at,
                        v_record.updated_at
                    );
                    v_count := v_count + 1;
                EXCEPTION WHEN OTHERS THEN
                    -- Log the specific error but continue with next record
                    v_error_count := v_error_count + 1;
                    RAISE WARNING 'Failed to insert assignment_sessions % (assignment: %, tutor: %): % (SQLSTATE: %)', 
                        v_record.id, v_record.assignment_id, v_record.tutor_id, SQLERRM, SQLSTATE;
                END;
            END IF;
            
            IF v_count % 10000 = 0 THEN
                RAISE NOTICE 'Migrated % assignment_sessions...', v_count;
            END IF;
            
        EXCEPTION WHEN OTHERS THEN
            v_error_count := v_error_count + 1;
            RAISE WARNING 'Failed to migrate assignment_sessions %: %', 
                v_record.id, SQLERRM;
        END;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % assignment_sessions (% errors)', v_count, v_error_count;
END;
$$ LANGUAGE plpgsql;

-- Migrate versions (PaperTrail audit table)
CREATE OR REPLACE FUNCTION migrate_versions()
RETURNS TABLE(migrated_count INTEGER) AS $$
DECLARE
    v_count INTEGER := 0;
    v_record RECORD;
    v_item_uuid UUID;
    v_created_by_uuid UUID;
    v_object_jsonb JSONB;
    v_error_count INTEGER := 0;
    v_tutor_email VARCHAR;
    v_user_email VARCHAR;
    v_system_user_uuid UUID;
BEGIN
    -- Get system user for missing created_by values
    -- This user should be created by 00_create_system_user.sql before migration
    SELECT id INTO v_system_user_uuid
    FROM users
    WHERE email = 'system@migration.internal'
    LIMIT 1;
    
    IF v_system_user_uuid IS NULL THEN
        RAISE EXCEPTION 'System user not found. Please run 00_create_system_user.sql first.';
    END IF;
    
    FOR v_record IN 
        SELECT * FROM source_versions
        ORDER BY id
    LOOP
        BEGIN
            -- Lookup item_id UUID by source_id based on item_type
            -- Map item_type to table name (e.g., 'Student' -> 'students')
            v_item_uuid := NULL;
            
            BEGIN
                -- Try to lookup UUID based on item_type
                IF v_record.item_type = 'Student' THEN
                    v_item_uuid := lookup_uuid_by_source_id('students', v_record.item_id);
                ELSIF v_record.item_type = 'Parent' THEN
                    v_item_uuid := lookup_uuid_by_source_id('parents', v_record.item_id);
                ELSIF v_record.item_type = 'User' THEN
                    -- Try lookup by source_id first
                    BEGIN
                        v_item_uuid := lookup_uuid_by_source_id('users', v_record.item_id);
                    EXCEPTION WHEN OTHERS THEN
                        v_item_uuid := NULL;
                    END;
                    
                    -- If not found by source_id, try email lookup from source_users
                    IF v_item_uuid IS NULL THEN
                        BEGIN
                            SELECT u.id INTO v_item_uuid
                            FROM users u
                            INNER JOIN source_users su ON su.id = v_record.item_id AND su.email = u.email
                            LIMIT 1;
                        EXCEPTION WHEN OTHERS THEN
                            NULL;
                        END;
                    END IF;
                ELSIF v_record.item_type = 'Tutor' THEN
                    -- Try lookup by source_id first
                    BEGIN
                        v_item_uuid := lookup_uuid_by_source_id('users', v_record.item_id);
                    EXCEPTION WHEN OTHERS THEN
                        v_item_uuid := NULL;
                    END;
                    
                    -- If not found by source_id, try email lookup (tutor might be merged with user)
                    -- First try source_tutors
                    IF v_item_uuid IS NULL THEN
                        BEGIN
                            SELECT u.id INTO v_item_uuid
                            FROM users u
                            INNER JOIN source_tutors st ON st.id = v_record.item_id AND st.email = u.email
                            LIMIT 1;
                        EXCEPTION WHEN OTHERS THEN
                            NULL;
                        END;
                    END IF;
                    
                    -- If still not found, try source_users
                    IF v_item_uuid IS NULL THEN
                        BEGIN
                            SELECT u.id INTO v_item_uuid
                            FROM users u
                            INNER JOIN source_users su ON su.id = v_record.item_id AND su.email = u.email
                            LIMIT 1;
                        EXCEPTION WHEN OTHERS THEN
                            NULL;
                        END;
                    END IF;
                ELSIF v_record.item_type = 'Assignment' THEN
                    v_item_uuid := lookup_uuid_by_source_id('assignments', v_record.item_id);
                ELSIF v_record.item_type = 'TutoringSession' THEN
                    -- Lookup assignment_sessions - check both source_id and p_id
                    -- First try by source_id
                    BEGIN
                        SELECT id INTO v_item_uuid
                        FROM assignment_sessions
                        WHERE source_id = v_record.item_id
                        LIMIT 1;
                    EXCEPTION WHEN OTHERS THEN
                        NULL;
                    END;
                    
                    -- If not found by source_id, try by p_id (since source_id maps to p_id)
                    IF v_item_uuid IS NULL THEN
                        BEGIN
                            SELECT id INTO v_item_uuid
                            FROM assignment_sessions
                            WHERE p_id = v_record.item_id
                            LIMIT 1;
                        EXCEPTION WHEN OTHERS THEN
                            NULL;
                        END;
                    END IF;
                    
                    -- If still not found, v_item_uuid remains NULL and will be handled below
                    -- (Skip version if item not found)
                ELSIF v_record.item_type = 'Subject' THEN
                    v_item_uuid := lookup_uuid_by_source_id('subjects', v_record.item_id);
                ELSIF v_record.item_type = 'Issue' THEN
                    v_item_uuid := lookup_uuid_by_source_id('issues', v_record.item_id);
                ELSIF v_record.item_type = 'Email' THEN
                    v_item_uuid := lookup_uuid_by_source_id('emails', v_record.item_id);
                ELSE
                    -- Unknown item_type, skip or log warning
                    RAISE WARNING 'Unknown item_type: % for version %', v_record.item_type, v_record.id;
                    CONTINUE;
                END IF;
            EXCEPTION WHEN OTHERS THEN
                -- Item not found, skip this version record
                v_error_count := v_error_count + 1;
                RAISE WARNING 'Failed to find % with source_id % for version %: %', 
                    v_record.item_type, v_record.item_id, v_record.id, SQLERRM;
                CONTINUE;
            END;
            
            -- Skip if item_uuid is still NULL (item not found)
            IF v_item_uuid IS NULL THEN
                v_error_count := v_error_count + 1;
                CONTINUE;
            END IF;
            
            -- Lookup created_by UUID from whodunnit (user email or ID)
            -- Try multiple methods to find the user
            v_created_by_uuid := NULL;
            IF v_record.whodunnit IS NOT NULL AND v_record.whodunnit != '' THEN
                BEGIN
                    -- Method 1: Try to find user by email first
                    SELECT id INTO v_created_by_uuid
                    FROM users
                    WHERE email = v_record.whodunnit
                    LIMIT 1;
                    
                    -- Method 2: If not found by email and whodunnit is numeric, try by source_id
                    IF v_created_by_uuid IS NULL AND v_record.whodunnit ~ '^[0-9]+$' THEN
                        BEGIN
                            v_created_by_uuid := lookup_uuid_by_source_id('users', v_record.whodunnit::INTEGER);
                        EXCEPTION WHEN OTHERS THEN
                            -- Not found by source_id, try checking source_tutors and source_users
                            BEGIN
                                -- Check source_tutors
                                SELECT email INTO v_tutor_email
                                FROM source_tutors
                                WHERE id = v_record.whodunnit::INTEGER
                                LIMIT 1;
                                
                                IF v_tutor_email IS NOT NULL THEN
                                    SELECT id INTO v_created_by_uuid
                                    FROM users
                                    WHERE email = v_tutor_email
                                    LIMIT 1;
                                END IF;
                                
                                -- If still not found, check source_users
                                IF v_created_by_uuid IS NULL THEN
                                    SELECT email INTO v_user_email
                                    FROM source_users
                                    WHERE id = v_record.whodunnit::INTEGER
                                    LIMIT 1;
                                    
                                    IF v_user_email IS NOT NULL THEN
                                        SELECT id INTO v_created_by_uuid
                                        FROM users
                                        WHERE email = v_user_email
                                        LIMIT 1;
                                    END IF;
                                END IF;
                            EXCEPTION WHEN OTHERS THEN
                                NULL;
                            END;
                        END;
                    END IF;
                EXCEPTION WHEN OTHERS THEN
                    -- User not found, will use system user as fallback
                    NULL;
                END;
            END IF;
            
            -- If created_by is still NULL, use system user as fallback
            -- This ensures created_by is never NULL (NOT NULL constraint)
            IF v_created_by_uuid IS NULL THEN
                v_created_by_uuid := v_system_user_uuid;
            END IF;
            
            -- Convert object TEXT to JSONB
            BEGIN
                v_object_jsonb := v_record.object::JSONB;
            EXCEPTION WHEN OTHERS THEN
                -- If conversion fails, try to create a valid JSONB object
                v_object_jsonb := jsonb_build_object('raw', v_record.object);
            END;
            
            -- Check if record already exists before inserting
            IF NOT EXISTS (
                SELECT 1 FROM versions 
                WHERE source_id = v_record.id
                   OR (item_type = v_record.item_type 
                       AND item_id = v_item_uuid
                       AND event = COALESCE(v_record.event, 'update')
                       AND created_at = v_record.created_at)
            ) THEN
                INSERT INTO versions (
                    id, source_id, item_type, item_id, event, object, created_at, created_by
                ) VALUES (
                    uuid_generate_v4(),
                    v_record.id,  -- Populate source_id
                    v_record.item_type,
                    v_item_uuid,
                    COALESCE(v_record.event, 'update'),
                    v_object_jsonb,
                    v_record.created_at,
                    v_created_by_uuid  -- Can be NULL now (column is nullable)
                );
                v_count := v_count + 1;
            END IF;
            
        EXCEPTION WHEN OTHERS THEN
            v_error_count := v_error_count + 1;
            RAISE WARNING 'Failed to migrate version %: %', v_record.id, SQLERRM;
        END;
        
        IF v_count % 1000 = 0 THEN
            RAISE NOTICE 'Migrated % versions...', v_count;
        END IF;
    END LOOP;
    
    RETURN QUERY SELECT v_count;
    RAISE NOTICE 'Completed: Migrated % versions (% errors)', v_count, v_error_count;
END;
$$ LANGUAGE plpgsql;

