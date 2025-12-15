-- ============================================
-- Migration Verification Script
-- Run this on DESTINATION database (cardinal-db)
-- Compares row counts between source and destination
-- ============================================
--
-- QUICK GUIDE - Which query to run?
-- ============================================
-- 
-- To check if missing assignment_sessions are due to tutor lookup failures:
--   → Run Query #4: "Assignment Sessions: Check if missing records are due to tutor lookup failures"
--
-- To check missing versions for TutoringSessions:
--   → Run Query #5: "Versions: Check missing TutoringSession versions"
--
-- To see overall migration status:
--   → Run Query #1: Row count comparisons (top of file)
--
-- ============================================

-- Compare row counts
SELECT 
    'subjects' as table_name,
    (SELECT COUNT(*) FROM source_subjects) as source_count,
    (SELECT COUNT(*) FROM subjects) as dest_count,
    (SELECT COUNT(*) FROM source_subjects) - (SELECT COUNT(*) FROM subjects) as difference
UNION ALL
SELECT 'students',
    (SELECT COUNT(*) FROM source_students),
    (SELECT COUNT(*) FROM students),
    (SELECT COUNT(*) FROM source_students) - (SELECT COUNT(*) FROM students)
UNION ALL
SELECT 'parents',
    (SELECT COUNT(*) FROM source_parents),
    (SELECT COUNT(*) FROM parents),
    (SELECT COUNT(*) FROM source_parents) - (SELECT COUNT(*) FROM parents)
UNION ALL
SELECT 'users',
    (SELECT COUNT(*) FROM source_users) + (SELECT COUNT(*) FROM source_tutors),
    (SELECT COUNT(*) FROM users),
    ((SELECT COUNT(*) FROM source_users) + (SELECT COUNT(*) FROM source_tutors)) - (SELECT COUNT(*) FROM users)
UNION ALL
SELECT 'user_roles',
    (SELECT COUNT(*) FROM users WHERE type IS NOT NULL) as expected_count,
    (SELECT COUNT(*) FROM user_roles) as actual_count,
    (SELECT COUNT(*) FROM users WHERE type IS NOT NULL) - (SELECT COUNT(*) FROM user_roles) as difference
UNION ALL
SELECT 'issues',
    (SELECT COUNT(*) FROM source_issues),
    (SELECT COUNT(*) FROM issues),
    (SELECT COUNT(*) FROM source_issues) - (SELECT COUNT(*) FROM issues)
UNION ALL
SELECT 'assignments',
    (SELECT COUNT(*) FROM source_assignments),
    (SELECT COUNT(*) FROM assignments),
    (SELECT COUNT(*) FROM source_assignments) - (SELECT COUNT(*) FROM assignments)
UNION ALL
SELECT 'assignment_sessions',
    (SELECT COUNT(*) FROM source_tutoring_sessions),
    (SELECT COUNT(*) FROM assignment_sessions),
    (SELECT COUNT(*) FROM source_tutoring_sessions) - (SELECT COUNT(*) FROM assignment_sessions)
UNION ALL
SELECT 'emails',
    (SELECT COUNT(*) FROM source_emails),
    (SELECT COUNT(*) FROM emails),
    (SELECT COUNT(*) FROM source_emails) - (SELECT COUNT(*) FROM emails)
UNION ALL
SELECT 'students_subjects',
    (SELECT COUNT(*) FROM source_students_subjects),
    (SELECT COUNT(*) FROM students_subjects),
    (SELECT COUNT(*) FROM source_students_subjects) - (SELECT COUNT(*) FROM students_subjects)
UNION ALL
SELECT 'assignment_students',
    (SELECT COUNT(*) FROM source_assignments_students),
    (SELECT COUNT(*) FROM assignment_students),
    (SELECT COUNT(*) FROM source_assignments_students) - (SELECT COUNT(*) FROM assignment_students)
UNION ALL
SELECT 'assignment_subjects',
    (SELECT COUNT(*) FROM source_assignments_subjects),
    (SELECT COUNT(*) FROM assignment_subjects),
    (SELECT COUNT(*) FROM source_assignments_subjects) - (SELECT COUNT(*) FROM assignment_subjects)
UNION ALL
SELECT 'student_parents',
    (SELECT COUNT(*) FROM source_parents_students),
    (SELECT COUNT(*) FROM student_parents),
    (SELECT COUNT(*) FROM source_parents_students) - (SELECT COUNT(*) FROM student_parents)
UNION ALL
SELECT 'students_issues',
    (SELECT COUNT(*) FROM source_issues_students),
    (SELECT COUNT(*) FROM students_issues),
    (SELECT COUNT(*) FROM source_issues_students) - (SELECT COUNT(*) FROM students_issues)
UNION ALL
SELECT 'tutors_subjects',
    (SELECT COUNT(*) FROM source_subjects_tutors),
    (SELECT COUNT(*) FROM tutors_subjects),
    (SELECT COUNT(*) FROM source_subjects_tutors) - (SELECT COUNT(*) FROM tutors_subjects)
UNION ALL
SELECT 'versions',
    (SELECT COUNT(*) FROM source_versions),
    (SELECT COUNT(*) FROM versions),
    (SELECT COUNT(*) FROM source_versions) - (SELECT COUNT(*) FROM versions)
ORDER BY table_name;

-- Check for records without source_id (should be zero for migrated tables)
SELECT 
    'subjects' as table_name,
    COUNT(*) as missing_source_id
FROM subjects
WHERE source_id IS NULL
UNION ALL
SELECT 'students', COUNT(*) FROM students WHERE source_id IS NULL
UNION ALL
SELECT 'parents', COUNT(*) FROM parents WHERE source_id IS NULL
UNION ALL
SELECT 'assignments', COUNT(*) FROM assignments WHERE source_id IS NULL
UNION ALL
SELECT 'emails', COUNT(*) FROM emails WHERE source_id IS NULL
UNION ALL
SELECT 'issues', COUNT(*) FROM issues WHERE source_id IS NULL
UNION ALL
SELECT 'assignment_sessions', COUNT(*) FROM assignment_sessions WHERE source_id IS NULL
UNION ALL
SELECT 'versions', COUNT(*) FROM versions WHERE source_id IS NULL
ORDER BY table_name;

-- ============================================
-- Detailed Discrepancy Analysis
-- ============================================

-- 1. Users: Explain email deduplication (EXPECTED)
SELECT 
    'Users: Email deduplication analysis' as analysis,
    (SELECT COUNT(*) FROM source_users) + (SELECT COUNT(*) FROM source_tutors) as source_total,
    (SELECT COUNT(DISTINCT email) FROM (
        SELECT email FROM source_users WHERE email IS NOT NULL AND email != ''
        UNION ALL
        SELECT email FROM source_tutors WHERE email IS NOT NULL AND email != ''
    ) AS combined) as distinct_emails_in_source,
    (SELECT COUNT(*) FROM users) as actual_users_migrated,
    ((SELECT COUNT(*) FROM source_users) + (SELECT COUNT(*) FROM source_tutors)) - (SELECT COUNT(*) FROM users) as difference,
    'EXPECTED: Users with duplicate emails are merged into single user' as explanation;

-- 2. Assignment Sessions: Find missing records
SELECT 
    'Assignment Sessions: Missing records analysis' as analysis,
    COUNT(*) as missing_count,
    'These records failed to migrate - check assignments/tutors' as note
FROM source_tutoring_sessions sts
WHERE NOT EXISTS (
    SELECT 1 FROM assignment_sessions 
    WHERE source_id = sts.id OR p_id = sts.id
);

-- Show why assignment_sessions are missing
SELECT 
    'Assignment Sessions: Details of missing records' as analysis,
    sts.id as source_id,
    sts.assignment_id,
    CASE WHEN EXISTS (
        SELECT 1 FROM assignments 
        WHERE source_id = sts.assignment_id OR p_id = sts.assignment_id
    ) THEN '✓ Found' ELSE '✗ Missing' END as assignment_status,
    sts.tutor_id,
    CASE WHEN EXISTS (
        SELECT 1 FROM users u
        WHERE u.source_id = sts.tutor_id
           OR EXISTS (SELECT 1 FROM source_tutors st WHERE st.id = sts.tutor_id AND st.email = u.email)
           OR EXISTS (SELECT 1 FROM source_users su WHERE su.id = sts.tutor_id AND su.email = u.email)
    ) THEN '✓ Found' ELSE '✗ Missing' END as tutor_status
FROM source_tutoring_sessions sts
WHERE NOT EXISTS (
    SELECT 1 FROM assignment_sessions 
    WHERE source_id = sts.id OR p_id = sts.id
)
ORDER BY sts.id
LIMIT 20;

-- 3. Versions: Missing by item_type (EXPECTED for missing references)
SELECT 
    'Versions: Missing records by item_type' as analysis,
    item_type,
    COUNT(*) as missing_count,
    ROUND(COUNT(*) * 100.0 / NULLIF((SELECT COUNT(*) FROM source_versions WHERE item_type = sv.item_type), 0), 2) as percentage_missing
FROM source_versions sv
WHERE NOT EXISTS (
    SELECT 1 FROM versions WHERE source_id = sv.id
)
GROUP BY item_type
ORDER BY missing_count DESC;

-- 4. Versions: Breakdown of why versions are missing
SELECT 
    'Versions: Missing analysis by item_type' as analysis,
    sv.item_type,
    COUNT(*) as missing_count,
    COUNT(DISTINCT sv.item_id) as unique_missing_items
FROM source_versions sv
WHERE NOT EXISTS (
    SELECT 1 FROM versions WHERE source_id = sv.id
)
GROUP BY sv.item_type
ORDER BY missing_count DESC;

-- ============================================
-- Detailed Discrepancy Analysis
-- ============================================

-- 1. Users: Explain email deduplication
SELECT 
    'Users: Email deduplication explanation' as analysis,
    (SELECT COUNT(*) FROM source_users) + (SELECT COUNT(*) FROM source_tutors) as source_total,
    (SELECT COUNT(DISTINCT email) FROM (
        SELECT email FROM source_users WHERE email IS NOT NULL
        UNION ALL
        SELECT email FROM source_tutors WHERE email IS NOT NULL
    ) AS combined) as distinct_emails_in_source,
    (SELECT COUNT(*) FROM users) as actual_users_migrated,
    'Users with duplicate emails are merged into single user' as explanation;

-- 2. Assignment Sessions: Find missing records
SELECT 
    'Assignment Sessions: Missing records' as analysis,
    COUNT(*) as missing_count
FROM source_tutoring_sessions sts
WHERE NOT EXISTS (
    SELECT 1 FROM assignment_sessions 
    WHERE source_id = sts.id OR p_id = sts.id
);

-- Show sample of missing assignment_sessions
SELECT 
    'Assignment Sessions: Sample missing records' as analysis,
    sts.id as source_id,
    sts.assignment_id,
    sts.tutor_id,
    CASE WHEN EXISTS (SELECT 1 FROM assignments WHERE source_id = sts.assignment_id OR p_id = sts.assignment_id) 
        THEN '✓ Found' ELSE '✗ NOT FOUND' END as assignment_status,
    CASE WHEN EXISTS (
        SELECT 1 FROM users u
        WHERE u.source_id = sts.tutor_id 
           OR EXISTS (SELECT 1 FROM source_tutors WHERE id = sts.tutor_id AND email = u.email)
           OR EXISTS (SELECT 1 FROM source_users WHERE id = sts.tutor_id AND email = u.email)
    ) THEN '✓ Found' ELSE '✗ NOT FOUND' END as tutor_status
FROM source_tutoring_sessions sts
WHERE NOT EXISTS (
    SELECT 1 FROM assignment_sessions 
    WHERE source_id = sts.id OR p_id = sts.id
)
LIMIT 10;

-- 3. Versions: Missing by item_type
SELECT 
    'Versions: Missing records by item_type' as analysis,
    item_type,
    COUNT(*) as missing_count,
    COUNT(DISTINCT item_id) as unique_missing_items,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM source_versions WHERE item_type = sv.item_type), 2) as percentage_missing
FROM source_versions sv
WHERE NOT EXISTS (
    SELECT 1 FROM versions WHERE source_id = sv.id
)
GROUP BY item_type
ORDER BY missing_count DESC;

-- 4. Assignment Sessions: Check if missing records are due to tutor/user merge issue
-- This specifically detects if tutor was merged with user (same email) causing lookup failure
SELECT 
    sts.id as tutoring_session_id,
    sts.tutor_id as source_tutor_id,
    sts.assignment_id,
    -- Check tutor/user merge scenario
    (SELECT email FROM source_tutors WHERE id = sts.tutor_id) as tutor_email,
    (SELECT email FROM source_users WHERE id = sts.tutor_id) as user_email,
    CASE 
        WHEN EXISTS (SELECT 1 FROM source_tutors WHERE id = sts.tutor_id) 
         AND EXISTS (SELECT 1 FROM source_users su WHERE su.email = (SELECT email FROM source_tutors WHERE id = sts.tutor_id))
        THEN '⚠️ MERGE SCENARIO: Tutor exists + User with same email exists'
        WHEN EXISTS (SELECT 1 FROM source_tutors WHERE id = sts.tutor_id) THEN '✓ Tutor exists (no merge)'
        WHEN EXISTS (SELECT 1 FROM source_users WHERE id = sts.tutor_id) THEN '✓ User exists'
        ELSE '✗ Not in source'
    END as merge_detection,
    -- Check if we can find by source_id (will fail for merged tutors)
    CASE 
        WHEN EXISTS (SELECT 1 FROM users WHERE source_id = sts.tutor_id) 
        THEN '✓ Found by source_id'
        ELSE '✗ NOT found by source_id'
    END as lookup_by_source_id,
    -- Check if we can find by email (should work for merged tutors)
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM users u
            INNER JOIN source_tutors st ON st.id = sts.tutor_id AND st.email = u.email
        ) THEN '✓ Found by email (from source_tutors)'
        WHEN EXISTS (
            SELECT 1 FROM users u
            INNER JOIN source_users su ON su.id = sts.tutor_id AND su.email = u.email
        ) THEN '✓ Found by email (from source_users)'
        ELSE '✗ NOT found by email either'
    END as lookup_by_email,
    -- Final verdict: Is this a merge issue?
    CASE 
        WHEN EXISTS (SELECT 1 FROM source_tutors WHERE id = sts.tutor_id) 
         AND EXISTS (SELECT 1 FROM source_users su WHERE su.email = (SELECT email FROM source_tutors WHERE id = sts.tutor_id))
         AND NOT EXISTS (SELECT 1 FROM users WHERE source_id = sts.tutor_id)
         AND EXISTS (
            SELECT 1 FROM users u
            INNER JOIN source_tutors st ON st.id = sts.tutor_id AND st.email = u.email
        )
        THEN '🎯 YES - This is tutor/user merge issue! Tutor merged, can find by email but not by source_id'
        WHEN NOT EXISTS (SELECT 1 FROM users WHERE source_id = sts.tutor_id)
         AND NOT EXISTS (
            SELECT 1 FROM users u
            INNER JOIN source_tutors st ON st.id = sts.tutor_id AND st.email = u.email
        )
        AND NOT EXISTS (
            SELECT 1 FROM users u
            INNER JOIN source_users su ON su.id = sts.tutor_id AND su.email = u.email
        )
        THEN '✗ NO - Tutor truly not found (different issue)'
        ELSE '❓ Unknown - Check manually'
    END as is_merge_issue,
    -- Check assignment (should be fine)
    CASE 
        WHEN EXISTS (SELECT 1 FROM assignments WHERE source_id = sts.assignment_id OR p_id = sts.assignment_id) 
        THEN '✓ Assignment found'
        ELSE '✗ Assignment NOT FOUND'
    END as assignment_status
FROM source_tutoring_sessions sts
WHERE NOT EXISTS (
    SELECT 1 FROM assignment_sessions 
    WHERE source_id = sts.id OR p_id = sts.id
)
ORDER BY sts.id
LIMIT 50;

-- 4a. Summary: Count how many missing assignment_sessions are due to tutor/user merge
SELECT 
    'Summary: Missing Assignment Sessions Analysis' as analysis,
    COUNT(*) as total_missing,
    COUNT(*) FILTER (WHERE EXISTS (
        SELECT 1 FROM source_tutors st 
        WHERE st.id = sts.tutor_id 
        AND EXISTS (SELECT 1 FROM source_users su WHERE su.email = st.email)
    ) AND NOT EXISTS (SELECT 1 FROM users WHERE source_id = sts.tutor_id)
    AND EXISTS (
        SELECT 1 FROM users u
        INNER JOIN source_tutors st ON st.id = sts.tutor_id AND st.email = u.email
    )) as count_due_to_merge_issue,
    COUNT(*) FILTER (WHERE NOT EXISTS (
        SELECT 1 FROM users u
        INNER JOIN source_tutors st ON st.id = sts.tutor_id AND st.email = u.email
    ) AND NOT EXISTS (
        SELECT 1 FROM users u
        INNER JOIN source_users su ON su.id = sts.tutor_id AND su.email = u.email
    )) as count_tutor_not_found_at_all,
    ROUND(COUNT(*) FILTER (WHERE EXISTS (
        SELECT 1 FROM source_tutors st 
        WHERE st.id = sts.tutor_id 
        AND EXISTS (SELECT 1 FROM source_users su WHERE su.email = st.email)
    ) AND NOT EXISTS (SELECT 1 FROM users WHERE source_id = sts.tutor_id)
    AND EXISTS (
        SELECT 1 FROM users u
        INNER JOIN source_tutors st ON st.id = sts.tutor_id AND st.email = u.email
    )) * 100.0 / NULLIF(COUNT(*), 0), 2) as percentage_due_to_merge
FROM source_tutoring_sessions sts
WHERE NOT EXISTS (
    SELECT 1 FROM assignment_sessions 
    WHERE source_id = sts.id OR p_id = sts.id
);

-- 5. Versions: Check missing TutoringSession versions
-- This shows versions that reference TutoringSessions that don't exist or weren't migrated
SELECT 
    sv.item_id as tutoring_session_id,
    COUNT(*) as version_count,
    CASE 
        WHEN EXISTS (SELECT 1 FROM source_tutoring_sessions WHERE id = sv.item_id) THEN '✓ Exists in source'
        ELSE '✗ Not in source (orphaned audit record)'
    END as source_status,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM assignment_sessions 
            WHERE source_id = sv.item_id OR p_id = sv.item_id
        ) THEN '✓ Migrated'
        ELSE '✗ Not migrated'
    END as migration_status
FROM source_versions sv
WHERE sv.item_type = 'TutoringSession'
  AND NOT EXISTS (
    SELECT 1 FROM versions WHERE source_id = sv.id
)
GROUP BY sv.item_id
ORDER BY version_count DESC
LIMIT 20;

-- 6. Versions: Summary of skipped versions by reason
SELECT 
    'Versions: Summary of skipped TutoringSession versions' as analysis,
    CASE 
        WHEN EXISTS (SELECT 1 FROM source_tutoring_sessions WHERE id = sv.item_id) THEN 'Exists in source but not migrated'
        ELSE 'Invalid (not in source)'
    END as skip_reason,
    COUNT(*) as version_count,
    COUNT(DISTINCT sv.item_id) as unique_tutoring_session_ids
FROM source_versions sv
WHERE sv.item_type = 'TutoringSession'
  AND NOT EXISTS (
    SELECT 1 FROM versions WHERE source_id = sv.id
)
GROUP BY 
    CASE 
        WHEN EXISTS (SELECT 1 FROM source_tutoring_sessions WHERE id = sv.item_id) THEN 'Exists in source but not migrated'
        ELSE 'Invalid (not in source)'
    END
ORDER BY version_count DESC;

-- Sample data verification
SELECT 
    'Sample subjects comparison' as check_type,
    (SELECT name FROM source_subjects ORDER BY id LIMIT 1) as source_sample,
    (SELECT name FROM subjects WHERE source_id = (SELECT id FROM source_subjects ORDER BY id LIMIT 1)) as dest_sample;



