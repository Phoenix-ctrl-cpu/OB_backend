-- ============================================
-- Diagnostic Script: Find Missing Records
-- ============================================

-- 1. Find missing subjects (by source_id)
SELECT 
    'Missing subjects (by source_id)' as diagnostic,
    ss.id as source_id,
    ss.name,
    'Not found in destination' as reason
FROM source_subjects ss
LEFT JOIN subjects s ON s.source_id = ss.id
WHERE s.id IS NULL
ORDER BY ss.id;

-- 2. Find subjects with duplicate names (explains why some weren't migrated)
SELECT 
    'Subjects with duplicate names in source' as diagnostic,
    name,
    COUNT(*) as duplicate_count,
    STRING_AGG(id::TEXT, ', ' ORDER BY id) as source_ids
FROM source_subjects
GROUP BY name
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC;

-- 3. Check which duplicate subjects were migrated
SELECT 
    'Duplicate subjects - which ones made it' as diagnostic,
    s.name,
    s.source_id,
    ss.count as total_in_source
FROM subjects s
JOIN (
    SELECT name, COUNT(*) as count
    FROM source_subjects
    GROUP BY name
    HAVING COUNT(*) > 1
) ss ON ss.name = s.name
ORDER BY s.name, s.source_id;

-- 4. Analyze users discrepancy
-- Count distinct emails in source
SELECT 
    'User email analysis' as diagnostic,
    COUNT(DISTINCT email) as distinct_emails,
    COUNT(*) as total_records
FROM (
    SELECT email FROM source_users
    UNION ALL
    SELECT email FROM source_tutors
) all_users;

-- 5. Find users/tutors not migrated (by source_id)
SELECT 
    'Missing users from source_users' as diagnostic,
    su.id as source_id,
    su.email,
    'Not found in destination' as reason
FROM source_users su
LEFT JOIN users u ON u.source_id = su.id
WHERE u.id IS NULL
ORDER BY su.id
LIMIT 20;

SELECT 
    'Missing tutors from source_tutors' as diagnostic,
    st.id as source_id,
    st.email,
    'Not found in destination' as reason
FROM source_tutors st
LEFT JOIN users u ON u.source_id = st.id
WHERE u.id IS NULL
ORDER BY st.id
LIMIT 20;

-- 6. Find users with duplicate emails (explains deduplication)
SELECT 
    'Duplicate emails across source_users and source_tutors' as diagnostic,
    email,
    COUNT(*) as occurrence_count,
    STRING_AGG(source_type || ':' || source_id::TEXT, ', ' ORDER BY source_type, source_id) as sources
FROM (
    SELECT 'user' as source_type, id as source_id, email FROM source_users
    UNION ALL
    SELECT 'tutor' as source_type, id as source_id, email FROM source_tutors
) all_sources
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY occurrence_count DESC
LIMIT 20;

-- 7. Missing assignments
SELECT 
    'Missing assignments (by source_id)' as diagnostic,
    sa.id as source_id,
    sa.tutor_id,
    'Not found in destination' as reason
FROM source_assignments sa
LEFT JOIN assignments a ON a.source_id = sa.id
WHERE a.id IS NULL
ORDER BY sa.id;

-- 8. Missing assignment_sessions
SELECT 
    'Missing assignment_sessions (by source_id)' as diagnostic,
    sts.id as source_id,
    sts.assignment_id,
    sts.tutor_id,
    'Not found in destination' as reason
FROM source_tutoring_sessions sts
LEFT JOIN assignment_sessions as_session ON as_session.source_id = sts.id
WHERE as_session.id IS NULL
ORDER BY sts.id
LIMIT 20;

-- 9. Find users without user_roles entries
SELECT 
    'Users without user_roles entries' as diagnostic,
    u.id as user_id,
    u.email,
    u.type,
    'Missing user_roles record' as reason
FROM users u
LEFT JOIN user_roles ur ON ur.user_id = u.id
WHERE ur.id IS NULL
  AND u.type IS NOT NULL
ORDER BY u.type, u.email
LIMIT 50;

-- 10. Check if all required roles exist
SELECT 
    'Roles existence check' as diagnostic,
    r.name as role_name,
    r.id as role_id,
    COUNT(ur.id) as user_count,
    CASE WHEN r.name IS NULL THEN 'MISSING ROLE' ELSE 'OK' END as status
FROM (SELECT unnest(ARRAY['Admin', 'Reader', 'Connect', 'Tutor']) as name) expected_roles
LEFT JOIN roles r ON r.name = expected_roles.name
LEFT JOIN user_roles ur ON ur.role_id = r.id
GROUP BY r.name, r.id
ORDER BY expected_roles.name;

-- 11. Find users with types that don't have corresponding roles
SELECT 
    'Users with invalid types (no matching role)' as diagnostic,
    u.id as user_id,
    u.email,
    u.type,
    'No matching role found' as reason
FROM users u
LEFT JOIN roles r ON r.name = u.type
WHERE u.type IS NOT NULL
  AND r.id IS NULL
ORDER BY u.type, u.email;

-- 12. Show user_roles mapping summary
SELECT 
    'User_roles mapping summary' as diagnostic,
    u.type,
    r.name as role_name,
    COUNT(ur.id) as user_count,
    CASE 
        WHEN u.type = r.name THEN '✓ Correct mapping'
        ELSE '✗ Mismatch'
    END as mapping_status
FROM users u
LEFT JOIN user_roles ur ON ur.user_id = u.id
LEFT JOIN roles r ON r.id = ur.role_id
WHERE u.type IS NOT NULL
GROUP BY u.type, r.name
ORDER BY u.type, r.name;

-- 13. Find assignments with missing tutors
SELECT 
    'Assignments with missing tutors' as diagnostic,
    sa.id as assignment_source_id,
    sa.tutor_id as tutor_source_id,
    CASE 
        WHEN EXISTS (SELECT 1 FROM source_users WHERE id = sa.tutor_id) THEN 'Exists in source_users'
        WHEN EXISTS (SELECT 1 FROM source_tutors WHERE id = sa.tutor_id) THEN 'Exists in source_tutors'
        ELSE 'NOT FOUND in source'
    END as tutor_status_in_source,
    CASE 
        WHEN EXISTS (SELECT 1 FROM users WHERE source_id = sa.tutor_id) THEN '✓ Migrated'
        ELSE '✗ NOT migrated'
    END as tutor_status_in_destination,
    sa.created_at as assignment_created_at
FROM source_assignments sa
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE source_id = sa.tutor_id
)
ORDER BY sa.id;

-- 14. Find tutors in source that weren't migrated
SELECT 
    'Tutors in source_users not migrated' as diagnostic,
    su.id as source_id,
    su.email,
    su.role,
    su.first_name,
    su.last_name,
    'Not found in destination users' as reason
FROM source_users su
LEFT JOIN users u ON u.source_id = su.id
WHERE u.id IS NULL
ORDER BY su.id;

SELECT 
    'Tutors in source_tutors not migrated' as diagnostic,
    st.id as source_id,
    st.email,
    st.first_name,
    st.last_name,
    CASE 
        WHEN st.email IS NULL OR st.email = '' THEN 'Email is NULL or empty'
        WHEN EXISTS (SELECT 1 FROM users WHERE email = st.email AND source_id != st.id) THEN 'Email exists with different source_id'
        ELSE 'Not found in destination users'
    END as reason
FROM source_tutors st
LEFT JOIN users u ON u.source_id = st.id
WHERE u.id IS NULL
ORDER BY st.id;

-- 15. Detailed investigation for specific tutor (replace 51 with the tutor_id you're investigating)
SELECT 
    'Detailed tutor investigation (tutor_id=51)' as diagnostic,
    'Source tutor record' as info_type,
    st.id as source_id,
    st.email,
    st.first_name,
    st.last_name,
    st.user_id as linked_user_id,
    CASE 
        WHEN st.email IS NULL OR st.email = '' THEN '✗ Email is NULL or empty'
        ELSE '✓ Email is valid'
    END as email_status
FROM source_tutors st
WHERE st.id = 51;

SELECT 
    'Detailed tutor investigation (tutor_id=51)' as diagnostic,
    'Destination user lookup by source_id' as info_type,
    u.id as user_id,
    u.source_id,
    u.email,
    u.type,
    CASE 
        WHEN u.id IS NULL THEN '✗ NOT FOUND'
        ELSE '✓ Found'
    END as status
FROM users u
WHERE u.source_id = 51;

SELECT 
    'Detailed tutor investigation (tutor_id=51)' as diagnostic,
    'Destination user lookup by email' as info_type,
    u.id as user_id,
    u.source_id,
    u.email,
    u.type,
    CASE 
        WHEN u.id IS NULL THEN '✗ NOT FOUND'
        WHEN u.source_id != 51 THEN '⚠ Found but different source_id'
        ELSE '✓ Found with matching source_id'
    END as status
FROM source_tutors st
LEFT JOIN users u ON u.email = st.email
WHERE st.id = 51;

-- 16. Check for p_id conflicts in assignment_sessions
SELECT 
    'Assignment Sessions: p_id conflicts' as diagnostic,
    sts.id as source_id,
    sts.id as would_be_p_id,
    CASE 
        WHEN EXISTS (SELECT 1 FROM assignment_sessions WHERE p_id = sts.id AND source_id != sts.id) THEN '✗ Conflict: p_id already used by different source_id'
        WHEN EXISTS (SELECT 1 FROM assignment_sessions WHERE p_id = sts.id AND source_id = sts.id) THEN '✓ Already exists with matching source_id'
        ELSE 'No conflict'
    END as conflict_status
FROM source_tutoring_sessions sts
WHERE NOT EXISTS (
    SELECT 1 FROM assignment_sessions 
    WHERE source_id = sts.id OR p_id = sts.id
)
LIMIT 20;

-- 17. Check if missing assignment_sessions can be inserted (test constraints)
SELECT 
    'Assignment Sessions: Constraint check for missing records' as diagnostic,
    sts.id as source_id,
    sts.assignment_id,
    sts.tutor_id,
    CASE 
        WHEN EXISTS (SELECT 1 FROM assignments WHERE source_id = sts.assignment_id OR p_id = sts.assignment_id) THEN '✓ Assignment found'
        ELSE '✗ Assignment missing'
    END as assignment_check,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM users u
            WHERE u.source_id = sts.tutor_id
               OR EXISTS (SELECT 1 FROM source_tutors st WHERE st.id = sts.tutor_id AND st.email = u.email)
               OR EXISTS (SELECT 1 FROM source_users su WHERE su.id = sts.tutor_id AND su.email = u.email)
        ) THEN '✓ Tutor found'
        ELSE '✗ Tutor missing'
    END as tutor_check,
    CASE 
        WHEN EXISTS (SELECT 1 FROM assignment_sessions WHERE p_id = sts.id AND source_id != sts.id) THEN '✗ p_id conflict with different source_id'
        WHEN EXISTS (SELECT 1 FROM assignment_sessions WHERE p_id = sts.id AND source_id = sts.id) THEN '⚠ Already exists'
        ELSE '✓ No p_id conflict'
    END as p_id_check
FROM source_tutoring_sessions sts
WHERE NOT EXISTS (
    SELECT 1 FROM assignment_sessions 
    WHERE source_id = sts.id OR p_id = sts.id
)
LIMIT 20;

-- 18. Check for duplicate p_id values in assignment_sessions
SELECT 
    'Assignment Sessions: p_id duplicates' as diagnostic,
    p_id,
    COUNT(*) as count,
    STRING_AGG(source_id::TEXT, ', ' ORDER BY source_id) as source_ids,
    STRING_AGG(id::TEXT, ', ' ORDER BY id) as uuid_ids
FROM assignment_sessions
GROUP BY p_id
HAVING COUNT(*) > 1
ORDER BY count DESC
LIMIT 10;



