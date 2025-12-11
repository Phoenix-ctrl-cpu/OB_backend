-- OPTIONAL: create database (run separately as required)
-- CREATE DATABASE <your_db_name> WITH OWNER = <current_user> ENCODING = 'UTF8' LC_COLLATE = 'en_US.UTF-8' LC_CTYPE = 'en_US.UTF-8' TEMPLATE = template0;
-- CREATE DATABASE cardinal_edu WITH OWNER = postgres ENCODING = 'UTF8' LC_COLLATE = 'en_US.UTF-8' LC_CTYPE = 'en_US.UTF-8' TEMPLATE = template0;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

--------------------------------------------------------------------------------
-- Generic trigger to auto-update updated_at on UPDATE
--------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

--------------------------------------------------------------------------------
-- Attach the timestamp trigger to all tables that have updated_at
--------------------------------------------------------------------------------
-- Event trigger function
CREATE OR REPLACE FUNCTION attach_updated_at_trigger()
RETURNS event_trigger AS $$
DECLARE
    obj record;
    tbl_schema text;
    tbl_name text;
    has_column boolean;
BEGIN
    FOR obj IN
        SELECT *
        FROM pg_event_trigger_ddl_commands()
        WHERE command_tag = 'CREATE TABLE'
    LOOP
        -- Parse schema and table from object_identity (format: schema.table)
        tbl_schema := split_part(obj.object_identity, '.', 1);
        tbl_name   := split_part(obj.object_identity, '.', 2);

        -- Check if new table has updated_at column
        SELECT EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = tbl_schema
              AND table_name = tbl_name
              AND column_name = 'updated_at'
        ) INTO has_column;

        -- If yes, attach trigger
        IF has_column THEN
            EXECUTE format(
                'CREATE TRIGGER trg_%I_set_updated_at
                 BEFORE UPDATE ON %I.%I
                 FOR EACH ROW
                 EXECUTE FUNCTION set_updated_at();',
                tbl_name, tbl_schema, tbl_name
            );
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- create event trigger
DROP EVENT TRIGGER IF EXISTS trg_auto_attach_updated_at;
CREATE EVENT TRIGGER trg_auto_attach_updated_at
ON ddl_command_end
WHEN TAG IN ('CREATE TABLE')
EXECUTE FUNCTION attach_updated_at_trigger();

--------------------------------------------------------------------------------
-- RBAC CORE
--------------------------------------------------------------------------------
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,   -- e.g. admin, master, connect, tutor, student, parent

    -- audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,   -- e.g. "create_assignment"

    -- audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE role_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,

    -- audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID,
    UNIQUE (role_id, permission_id)
);

--------------------------------------------------------------------------------
-- USERS
--------------------------------------------------------------------------------
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    -- user type
    type VARCHAR(20) NOT NULL CHECK (type IN ('Admin','Reader','Connect','Tutor')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','inactive','suspended','pending')),

    -- login tracking fields
    sign_in_count INT DEFAULT 0,
    current_sign_in_at TIMESTAMPTZ,
    last_sign_in_at TIMESTAMPTZ,
    current_sign_in_ip VARCHAR(50),
    last_sign_in_ip VARCHAR(50),

    -- password reset fields
    reset_token VARCHAR(255),
    reset_token_expiry TIMESTAMP,

    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID
);

--------------------------------------------------------------------------------
-- USER ROLES (new: many-to-many users ↔ roles)
--------------------------------------------------------------------------------
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),

    UNIQUE(user_id, role_id)
);

--------------------------------------------------------------------------------
-- USER DETAILS
--------------------------------------------------------------------------------
CREATE TABLE user_details (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    -- personal info
    gender VARCHAR(20),
    date_of_birth DATE CHECK (date_of_birth IS NULL OR date_of_birth <= CURRENT_DATE),
    secondary_email VARCHAR(255),
    mobile_phone VARCHAR(20),
    home_phone VARCHAR(20),
    work_phone VARCHAR(20),

    -- address info
    street VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    zip VARCHAR(20),

    -- academic info (tutor/students)
    high_school VARCHAR(255),
    undergrad_university VARCHAR(255),
    major VARCHAR(100),
    minor VARCHAR(100),
    school VARCHAR(255),
    grade VARCHAR(50),

    -- tutoring info
    hourly_rate NUMERIC(10,2),

    -- students notes
    notes TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    
    UNIQUE(user_id)
);

--------------------------------------------------------------------------------
-- ACADEMICS
--------------------------------------------------------------------------------
CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,

    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

--------------------------------------------------------------------------------
-- STUDENTS TABLE
--------------------------------------------------------------------------------
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    street VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    zip VARCHAR(20),
    school VARCHAR(255),
    grade VARCHAR(50),
    gender VARCHAR(20) DEFAULT 'prefer_not_to_say' CHECK (gender IN ('male','female','other','prefer_not_to_say')),
    notes TEXT,
    mobile_phone VARCHAR(20),
    home_phone VARCHAR(20),
    graduation_year SMALLINT,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','inactive','prospective')),
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

--------------------------------------------------------------------------------
-- CATEGORIES TABLE
--------------------------------------------------------------------------------
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,

    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

--------------------------------------------------------------------------------
-- ISSUES TABLE
--------------------------------------------------------------------------------
CREATE TABLE issues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(100) NOT NULL,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    description TEXT,

    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

--------------------------------------------------------------------------------
-- SEQUENCES FOR P_ID (auto-incrementing tracking numbers)
--------------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS assignments_p_id_seq START WITH 28500;
CREATE SEQUENCE IF NOT EXISTS assignment_sessions_p_id_seq START WITH 180000;

--------------------------------------------------------------------------------
-- ASSIGNMENTS TABLE
--------------------------------------------------------------------------------
CREATE TABLE assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    p_id INTEGER NOT NULL DEFAULT nextval('assignments_p_id_seq') UNIQUE,
    title VARCHAR(255),  -- nullable
    description TEXT,
    tutor_id UUID NOT NULL REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','inactive','pending')),

    -- rates
    client_rate NUMERIC(10,2),
    tutor_rate NUMERIC(10,2),

    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Create unique index for p_id
CREATE UNIQUE INDEX IDX_assignments_p_id ON assignments (p_id);

CREATE TABLE assignment_students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','pending','completed')),
    target_date DATE,
    completion_date DATE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    UNIQUE(assignment_id, student_id)
);

CREATE TABLE assignment_subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    UNIQUE(assignment_id, subject_id)
);

--------------------------------------------------------------------------------
-- ASSIGNMENT SESSIONS
--------------------------------------------------------------------------------
CREATE TABLE assignment_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    p_id INTEGER NOT NULL DEFAULT nextval('assignment_sessions_p_id_seq') UNIQUE,
    assignment_id UUID REFERENCES assignments(id),
    tutor_id UUID REFERENCES users(id),
    date DATE,
    start_time TIME WITHOUT TIME ZONE,
    end_time TIME WITHOUT TIME ZONE,
    duration INTEGER,
    client_payment DECIMAL(10,2),
    tutor_payment DECIMAL(10,2),
    notes TEXT,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','cancelled','completed')),

    -- NOTE: No check constraint on end_time > start_time to allow sessions crossing midnight

    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Create unique index for p_id
CREATE UNIQUE INDEX IDX_assignment_sessions_p_id ON assignment_sessions (p_id);

--------------------------------------------------------------------------------
-- VERSIONS TABLE (for audit history)
--------------------------------------------------------------------------------
-- This table stores version history for any type of item (sessions, assignments, etc.).
-- Whenever an item is updated or deleted, a snapshot of the previous state
-- is stored in this table as a JSON object, allowing for complete audit history.

CREATE TABLE versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_type VARCHAR(50) NOT NULL,
    item_id UUID NOT NULL,
    event VARCHAR(20) DEFAULT 'update',
    object JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID NOT NULL,

    -- Foreign key
    CONSTRAINT fk_versions_creator
        FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IDX_versions_item_type_item_id ON versions(item_type, item_id);
CREATE INDEX IDX_versions_item_id ON versions(item_id);
CREATE INDEX IDX_versions_created_at ON versions(created_at);
CREATE INDEX IDX_versions_event ON versions(event);

-- Add comments to document the table
COMMENT ON TABLE versions IS 'Stores version history for any type of item';
COMMENT ON COLUMN versions.item_type IS 'Type of item being versioned (e.g., assignment_session, assignment)';
COMMENT ON COLUMN versions.item_id IS 'Reference to the item being versioned';
COMMENT ON COLUMN versions.event IS 'Type of event that created this version (create, update, delete, destroy)';
COMMENT ON COLUMN versions.object IS 'JSON object containing the complete state of the item at this version';
COMMENT ON COLUMN versions.created_at IS 'Timestamp when this version was created';
COMMENT ON COLUMN versions.created_by IS 'User who created this version (who updated the item)';

--------------------------------------------------------------------------------
-- PARENTS TABLE
--------------------------------------------------------------------------------
CREATE TABLE parents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    street VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    zip VARCHAR(20),
    mobile_phone VARCHAR(20),
    home_phone VARCHAR(20),
    work_phone VARCHAR(20),
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

--------------------------------------------------------------------------------
-- RELATIONSHIPS
--------------------------------------------------------------------------------
CREATE TABLE student_parents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    parent_id  UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    UNIQUE(student_id, parent_id)
);

CREATE TABLE students_subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),

    UNIQUE(student_id, subject_id)
);

CREATE TABLE tutors_subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tutor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),

    UNIQUE(tutor_id, subject_id)
);

--------------------------------------------------------------------------------
-- EMAILS & ISSUES
--------------------------------------------------------------------------------
CREATE TABLE emails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipients TEXT,
    subject TEXT,
    body TEXT,
    source TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

--------------------------------------------------------------------------------
-- ISSUES ↔ STUDENTS
--------------------------------------------------------------------------------
CREATE TABLE students_issues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),

    UNIQUE(student_id, issue_id)
);

--------------------------------------------------------------------------------
-- End of script
--------------------------------------------------------------------------------
