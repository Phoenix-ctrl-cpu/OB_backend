-- ============================================
-- Fix Missing assignment_subjects Records
-- ============================================
-- This script inserts the 19 missing assignment_subjects records
-- that have both assignments and subjects in the destination

DO $$
DECLARE
    v_inserted_count INTEGER;
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Fixing Missing assignment_subjects';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';

    -- Insert missing records
    INSERT INTO assignment_subjects (id, assignment_id, subject_id, created_at, updated_at)
    SELECT 
        uuid_generate_v4(),
        a.id AS assignment_id,
        s.id AS subject_id,
        NOW(),
        NOW()
    FROM source_assignments_subjects sas
    INNER JOIN assignments a ON (a.source_id = sas.assignment_id OR a.p_id = sas.assignment_id)
    INNER JOIN subjects s ON s.source_id = sas.subject_id
    LEFT JOIN assignment_subjects as_dest ON (
        as_dest.assignment_id = a.id AND as_dest.subject_id = s.id
    )
    WHERE as_dest.id IS NULL  -- Not already migrated
    ON CONFLICT (assignment_id, subject_id) DO NOTHING;

    GET DIAGNOSTICS v_inserted_count = ROW_COUNT;

    RAISE NOTICE 'Inserted % missing assignment_subjects records', v_inserted_count;
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Fix Complete';
    RAISE NOTICE '========================================';
END $$;


