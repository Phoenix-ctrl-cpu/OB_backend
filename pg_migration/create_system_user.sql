-- ============================================
-- Seed Script: Permissions, Roles, Admin User, and System User
-- Based on seed scripts from OB_backend
-- ============================================
-- Run this BEFORE running the migration
-- This ensures all roles, permissions, and system users exist

DO $$
DECLARE
    v_permission_id UUID;
    v_role_id UUID;
    v_admin_user_id UUID;
    v_system_user_id UUID;
    v_admin_role_id UUID;
    v_reader_role_id UUID;
    v_permission_name TEXT;
    v_role_name TEXT;
    v_permission_map JSONB := '{}'::JSONB;
    v_role_map JSONB := '{}'::JSONB;
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Starting Seed Script';
    RAISE NOTICE '========================================';
    
    -- ============================================
    -- Step 1: Seed Permissions
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE 'Step 1: Seeding Permissions...';
    
    FOR v_permission_name IN 
        SELECT unnest(ARRAY[
            'user:create', 'user:read', 'user:list', 'user:update', 'user:delete',
            'user:admin-reset-password', 'user:status-update',
            'subject:create', 'subject:read', 'subject:list', 'subject:update', 'subject:delete', 'subject:assign',
            'issue:create', 'issue:read', 'issue:list', 'issue:update', 'issue:delete',
            'issue:student-assign', 'issue:student-list',
            'category:create', 'category:read', 'category:list', 'category:update', 'category:delete',
            'permission:manage', 'permission:assign',
            'user-detail:read', 'user-detail:update',
            'student:create', 'student:read', 'student:list', 'student:update', 'student:delete',
            'parent:create', 'parent:read', 'parent:list', 'parent:update', 'parent:delete',
            'assignment:create', 'assignment:read', 'assignment:list', 'assignment:update', 'assignment:delete',
            'assignment:submit', 'assignment:grade', 'assignment:read-student-parent',
            'session:create', 'session:read', 'session:update', 'session:delete', 'sessionVersion:read',
            'email:list', 'email:read', 'email:update', 'email:delete',
            'export:sessions', 'export:clients',
            'global-search:list'
        ])
    LOOP
        INSERT INTO permissions (id, name, created_at, updated_at, is_deleted)
        VALUES (uuid_generate_v4(), v_permission_name, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, false)
        ON CONFLICT (name) 
        DO UPDATE SET 
            updated_at = CURRENT_TIMESTAMP,
            is_deleted = false
        RETURNING id INTO v_permission_id;
        
        v_permission_map := jsonb_set(v_permission_map, ARRAY[v_permission_name], to_jsonb(v_permission_id::TEXT));
    END LOOP;
    
    RAISE NOTICE '✓ Permissions seeded';
    
    -- ============================================
    -- Step 2: Seed Roles
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE 'Step 2: Seeding Roles...';
    
    FOR v_role_name IN 
        SELECT unnest(ARRAY['Admin', 'Reader', 'Connect', 'Tutor', 'Billing'])
    LOOP
        INSERT INTO roles (id, name, created_at, updated_at, is_deleted)
        VALUES (uuid_generate_v4(), v_role_name, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, false)
        ON CONFLICT (name) 
        DO UPDATE SET 
            updated_at = CURRENT_TIMESTAMP,
            is_deleted = false
        RETURNING id INTO v_role_id;
        
        v_role_map := jsonb_set(v_role_map, ARRAY[v_role_name], to_jsonb(v_role_id::TEXT));
        
        -- Store role IDs for later use
        IF v_role_name = 'Admin' THEN
            v_admin_role_id := v_role_id;
        ELSIF v_role_name = 'Reader' THEN
            v_reader_role_id := v_role_id;
        END IF;
    END LOOP;
    
    RAISE NOTICE '✓ Roles seeded';
    
    -- ============================================
    -- Step 3: Assign Permissions to Roles
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE 'Step 3: Assigning Permissions to Roles...';
    
    -- Admin: All permissions
    FOR v_permission_name IN 
        SELECT unnest(ARRAY[
            'user:create', 'user:read', 'user:list', 'user:update', 'user:delete',
            'user:admin-reset-password', 'user:status-update',
            'subject:create', 'subject:read', 'subject:list', 'subject:update', 'subject:delete', 'subject:assign',
            'issue:create', 'issue:read', 'issue:list', 'issue:update', 'issue:delete',
            'issue:student-assign', 'issue:student-list',
            'category:create', 'category:read', 'category:list', 'category:update', 'category:delete',
            'permission:manage', 'permission:assign',
            'user-detail:read', 'user-detail:update',
            'parent:create', 'parent:read', 'parent:list', 'parent:update', 'parent:delete',
            'student:create', 'student:read', 'student:list', 'student:update', 'student:delete',
            'assignment:create', 'assignment:read', 'assignment:list', 'assignment:update', 'assignment:delete',
            'assignment:submit', 'assignment:grade', 'assignment:read-student-parent',
            'session:read', 'session:update', 'session:delete', 'sessionVersion:read',
            'email:list', 'email:read', 'email:update', 'email:delete',
            'export:sessions', 'export:clients',
            'global-search:list'
        ])
    LOOP
        INSERT INTO role_permissions (id, role_id, permission_id, created_at, updated_at)
        SELECT uuid_generate_v4(), 
               (v_role_map->>'Admin')::UUID,
               (v_permission_map->>v_permission_name)::UUID,
               CURRENT_TIMESTAMP,
               CURRENT_TIMESTAMP
        ON CONFLICT (role_id, permission_id) DO NOTHING;
    END LOOP;
    
    -- Reader permissions
    FOR v_permission_name IN 
        SELECT unnest(ARRAY[
            'subject:create', 'subject:read', 'subject:list', 'subject:update', 'subject:delete', 'subject:assign',
            'issue:create', 'issue:read', 'issue:list', 'issue:update', 'issue:delete',
            'category:create', 'category:read', 'category:list', 'category:update', 'category:delete',
            'user-detail:read', 'user-detail:update',
            'parent:create', 'parent:read', 'parent:list', 'parent:update', 'parent:delete',
            'student:create', 'student:read', 'student:list', 'student:update', 'student:delete',
            'session:read'
        ])
    LOOP
        INSERT INTO role_permissions (id, role_id, permission_id, created_at, updated_at)
        SELECT uuid_generate_v4(), 
               (v_role_map->>'Reader')::UUID,
               (v_permission_map->>v_permission_name)::UUID,
               CURRENT_TIMESTAMP,
               CURRENT_TIMESTAMP
        ON CONFLICT (role_id, permission_id) DO NOTHING;
    END LOOP;
    
    -- Connect permissions
    FOR v_permission_name IN 
        SELECT unnest(ARRAY[
            'user:create', 'user:read', 'user:list', 'user:update',
            'subject:read', 'subject:list',
            'issue:read', 'issue:list',
            'category:read', 'category:list',
            'user-detail:read',
            'parent:create', 'parent:read', 'parent:list', 'parent:update', 'parent:delete',
            'student:create', 'student:read', 'student:list', 'student:update', 'student:delete',
            'assignment:create', 'assignment:read', 'assignment:list', 'assignment:update', 'assignment:delete',
            'assignment:submit', 'assignment:grade', 'assignment:read-student-parent',
            'session:read', 'session:update', 'session:delete',
            'global-search:list'
        ])
    LOOP
        INSERT INTO role_permissions (id, role_id, permission_id, created_at, updated_at)
        SELECT uuid_generate_v4(), 
               (v_role_map->>'Connect')::UUID,
               (v_permission_map->>v_permission_name)::UUID,
               CURRENT_TIMESTAMP,
               CURRENT_TIMESTAMP
        ON CONFLICT (role_id, permission_id) DO NOTHING;
    END LOOP;
    
    -- Tutor permissions
    FOR v_permission_name IN 
        SELECT unnest(ARRAY[
            'subject:read', 'subject:list',
            'issue:read', 'issue:list',
            'category:read', 'category:list',
            'user-detail:read',
            'assignment:read', 'assignment:read-student-parent',
            'session:create', 'session:read', 'session:update', 'session:delete',
            'global-search:list'
        ])
    LOOP
        INSERT INTO role_permissions (id, role_id, permission_id, created_at, updated_at)
        SELECT uuid_generate_v4(), 
               (v_role_map->>'Tutor')::UUID,
               (v_permission_map->>v_permission_name)::UUID,
               CURRENT_TIMESTAMP,
               CURRENT_TIMESTAMP
        ON CONFLICT (role_id, permission_id) DO NOTHING;
    END LOOP;
    
    -- Billing permissions
    FOR v_permission_name IN 
        SELECT unnest(ARRAY[
            'user:read', 'user:list',
            'subject:read', 'subject:list',
            'issue:read', 'issue:list', 'issue:student-list',
            'category:read', 'category:list',
            'user-detail:read',
            'parent:read', 'parent:list',
            'student:read', 'student:list',
            'assignment:read', 'assignment:list', 'assignment:read-student-parent',
            'session:read', 'sessionVersion:read',
            'email:list', 'email:read',
            'global-search:list'
        ])
    LOOP
        INSERT INTO role_permissions (id, role_id, permission_id, created_at, updated_at)
        SELECT uuid_generate_v4(), 
               (v_role_map->>'Billing')::UUID,
               (v_permission_map->>v_permission_name)::UUID,
               CURRENT_TIMESTAMP,
               CURRENT_TIMESTAMP
        ON CONFLICT (role_id, permission_id) DO NOTHING;
    END LOOP;
    
    RAISE NOTICE '✓ Permissions assigned to roles';
    
    -- ============================================
    -- Step 4: Create Admin User
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE 'Step 4: Creating Admin User...';
    
    -- Check if admin user exists
    SELECT id INTO v_admin_user_id
    FROM users
    WHERE email = 'admin@cardinaleducation.com'
    LIMIT 1;
    
    IF v_admin_user_id IS NULL THEN
        -- Insert new admin user
        -- Note: Password hash for "Admin@123" - you should generate this properly with bcrypt
        -- For now using a placeholder - update this with actual bcrypt hash
        INSERT INTO users (
            id, email, password_hash, first_name, last_name, type, status,
            sign_in_count, is_deleted, created_at, updated_at
        ) VALUES (
            uuid_generate_v4(),
            'admin@cardinaleducation.com',
            '$2b$10$placeholder_hash_replace_with_actual_bcrypt_hash',  -- Replace with actual bcrypt hash
            'Admin',
            'User',
            'Admin',
            'active',
            0,
            false,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        RETURNING id INTO v_admin_user_id;
        
        RAISE NOTICE '✓ Admin user created: %', v_admin_user_id;
    ELSE
        -- Update existing admin user
        UPDATE users
        SET first_name = 'Admin',
            last_name = 'User',
            type = 'Admin',
            status = 'active',
            is_deleted = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = v_admin_user_id;
        
        RAISE NOTICE '✓ Admin user updated: %', v_admin_user_id;
    END IF;
    
    -- Assign Admin role to admin user
    IF NOT EXISTS (
        SELECT 1 FROM user_roles 
        WHERE user_id = v_admin_user_id AND role_id = v_admin_role_id
    ) THEN
        INSERT INTO user_roles (id, user_id, role_id, created_at, updated_at)
        VALUES (uuid_generate_v4(), v_admin_user_id, v_admin_role_id, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
        RAISE NOTICE '✓ Admin role assigned to admin user';
    END IF;
    
    -- ============================================
    -- Step 5: Create System User for Migration
    -- ============================================
    RAISE NOTICE '';
    RAISE NOTICE 'Step 5: Creating System User for Migration...';
    
    -- Check if system user exists
    SELECT id INTO v_system_user_id
    FROM users
    WHERE email = 'system@migration.internal'
    LIMIT 1;
    
    IF v_system_user_id IS NULL THEN
        -- Create system user
        INSERT INTO users (
            id, email, password_hash, first_name, last_name, type, status,
            sign_in_count, is_deleted, created_at, updated_at
        ) VALUES (
            uuid_generate_v4(),
            'system@migration.internal',
            '',  -- No password for system user
            'System',
            'Migration',
            'Reader',  -- Default role
            'active',
            0,
            false,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        RETURNING id INTO v_system_user_id;
        
        RAISE NOTICE '✓ System user created: %', v_system_user_id;
    ELSE
        -- Ensure system user is active
        UPDATE users
        SET status = 'active',
            is_deleted = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = v_system_user_id
          AND (status != 'active' OR is_deleted = true);
        
        RAISE NOTICE '✓ System user already exists: %', v_system_user_id;
    END IF;
    
    -- Assign Reader role to system user
    IF NOT EXISTS (
        SELECT 1 FROM user_roles 
        WHERE user_id = v_system_user_id AND role_id = v_reader_role_id
    ) THEN
        INSERT INTO user_roles (id, user_id, role_id, created_at, updated_at)
        VALUES (uuid_generate_v4(), v_system_user_id, v_reader_role_id, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
        RAISE NOTICE '✓ Reader role assigned to system user';
    END IF;
    
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Seed Script Completed Successfully!';
    RAISE NOTICE '========================================';
    
END $$;

-- Verification queries
SELECT 'Permissions Count' as info, COUNT(*) as count FROM permissions;
SELECT 'Roles Count' as info, COUNT(*) as count FROM roles;
SELECT 'Role-Permissions Count' as info, COUNT(*) as count FROM role_permissions;
SELECT 'Admin User' as info, id, email, first_name || ' ' || last_name as name, type, status FROM users WHERE email = 'admin@cardinaleducation.com';
SELECT 'System User' as info, id, email, first_name || ' ' || last_name as name, type, status FROM users WHERE email = 'system@migration.internal';
