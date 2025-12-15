-- ============================================
-- Create Foreign Tables
-- Run this on DESTINATION database (cardinal-db)
-- These tables provide access to source database tables
-- ============================================

-- Subjects
CREATE FOREIGN TABLE IF NOT EXISTS source_subjects (
    id INTEGER,
    name VARCHAR,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'subjects');

-- Students
CREATE FOREIGN TABLE IF NOT EXISTS source_students (
    id INTEGER,
    email VARCHAR,
    first_name VARCHAR,
    last_name VARCHAR,
    street VARCHAR,
    city VARCHAR,
    state VARCHAR,
    zip VARCHAR,
    mobile_phone VARCHAR,
    home_phone VARCHAR,
    school VARCHAR,
    grade VARCHAR,
    date_of_birth DATE,
    notes TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    gender VARCHAR,
    user_id INTEGER,
    status VARCHAR
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'students');

-- Parents
CREATE FOREIGN TABLE IF NOT EXISTS source_parents (
    id INTEGER,
    email VARCHAR,
    first_name VARCHAR,
    last_name VARCHAR,
    street VARCHAR,
    city VARCHAR,
    state VARCHAR,
    zip VARCHAR,
    mobile_phone VARCHAR,
    home_phone VARCHAR,
    work_phone VARCHAR,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    user_id INTEGER
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'parents');

-- Users
CREATE FOREIGN TABLE IF NOT EXISTS source_users (
    id INTEGER,
    email VARCHAR,
    encrypted_password VARCHAR,
    reset_password_token VARCHAR,
    reset_password_sent_at TIMESTAMP,
    remember_created_at TIMESTAMP,
    sign_in_count INTEGER,
    current_sign_in_at TIMESTAMP,
    last_sign_in_at TIMESTAMP,
    current_sign_in_ip VARCHAR,
    last_sign_in_ip VARCHAR,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    first_name VARCHAR,
    last_name VARCHAR,
    role VARCHAR,
    status VARCHAR
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'users');

-- Tutors
CREATE FOREIGN TABLE IF NOT EXISTS source_tutors (
    id INTEGER,
    email VARCHAR,
    secondary_email VARCHAR,
    first_name VARCHAR,
    last_name VARCHAR,
    street VARCHAR,
    city VARCHAR,
    state VARCHAR,
    zip VARCHAR,
    mobile_phone VARCHAR,
    high_school VARCHAR,
    undergrad_university VARCHAR,
    major VARCHAR,
    minor VARCHAR,
    default_hourly_rate NUMERIC,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    user_id INTEGER
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'tutors');

-- Assignments
CREATE FOREIGN TABLE IF NOT EXISTS source_assignments (
    id INTEGER,
    tutor_id INTEGER,
    client_rate NUMERIC,
    tutor_rate NUMERIC,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    status VARCHAR
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'assignments');

-- Issues
CREATE FOREIGN TABLE IF NOT EXISTS source_issues (
    id INTEGER,
    title VARCHAR,
    category VARCHAR,
    description TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'issues');

-- Tutoring Sessions
CREATE FOREIGN TABLE IF NOT EXISTS source_tutoring_sessions (
    id INTEGER,
    assignment_id INTEGER,
    tutor_id INTEGER,
    date DATE,
    start_time TIME,
    end_time TIME,
    client_hourly_rate NUMERIC,
    tutor_hourly_rate NUMERIC,
    notes TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'tutoring_sessions');

-- Emails
CREATE FOREIGN TABLE IF NOT EXISTS source_emails (
    id INTEGER,
    recipients TEXT,
    subject TEXT,
    body TEXT,
    source TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'emails');

-- Junction Tables
CREATE FOREIGN TABLE IF NOT EXISTS source_students_subjects (
    student_id INTEGER,
    subject_id INTEGER
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'students_subjects');

CREATE FOREIGN TABLE IF NOT EXISTS source_assignments_students (
    assignment_id INTEGER,
    student_id INTEGER
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'assignments_students');

CREATE FOREIGN TABLE IF NOT EXISTS source_assignments_subjects (
    assignment_id INTEGER,
    subject_id INTEGER
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'assignments_subjects');

CREATE FOREIGN TABLE IF NOT EXISTS source_parents_students (
    student_id INTEGER,
    parent_id INTEGER
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'parents_students');

CREATE FOREIGN TABLE IF NOT EXISTS source_issues_students (
    student_id INTEGER,
    issue_id INTEGER
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'issues_students');

CREATE FOREIGN TABLE IF NOT EXISTS source_subjects_tutors (
    id INTEGER,
    tutor_id INTEGER,
    subject_id INTEGER
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'subjects_tutors');

-- Versions (PaperTrail audit table)
CREATE FOREIGN TABLE IF NOT EXISTS source_versions (
    id INTEGER,
    item_type VARCHAR,
    item_id INTEGER,
    event VARCHAR,
    whodunnit VARCHAR,
    object TEXT,
    created_at TIMESTAMP
)
SERVER source_db_server
OPTIONS (schema_name 'public', table_name 'versions');

-- ============================================
-- Add source_id columns for migration
-- These are required by the migration functions
-- ============================================

-- Add source_id columns (required by migration functions)
ALTER TABLE subjects ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE emails ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE students ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE parents ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE issues ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE users ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE assignments ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE assignment_sessions ADD COLUMN IF NOT EXISTS source_id INTEGER;

-- Add source_id columns to junction tables
ALTER TABLE assignment_students ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE assignment_subjects ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE student_parents ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE students_subjects ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE tutors_subjects ADD COLUMN IF NOT EXISTS source_id INTEGER;
ALTER TABLE students_issues ADD COLUMN IF NOT EXISTS source_id INTEGER;

-- Add source_id to versions table
ALTER TABLE versions ADD COLUMN IF NOT EXISTS source_id INTEGER;

-- Test foreign table access (run these queries manually after creating tables)
-- SELECT COUNT(*) as source_subjects_count FROM source_subjects;
-- SELECT COUNT(*) as source_students_count FROM source_students;

-- ============================================
-- Add unique constraints and indexes for faster migrations
-- These constraints enable efficient ON CONFLICT handling and faster duplicate checks
-- ============================================

-- Unique indexes on source_id columns (one-to-one mapping)
CREATE UNIQUE INDEX IF NOT EXISTS idx_assignments_source_id_unique ON assignments(source_id) ;
CREATE UNIQUE INDEX IF NOT EXISTS idx_assignment_sessions_source_id_unique ON assignment_sessions(source_id) ;
CREATE UNIQUE INDEX IF NOT EXISTS idx_emails_source_id_unique ON emails(source_id) ;
CREATE UNIQUE INDEX IF NOT EXISTS idx_versions_source_id_unique ON versions(source_id) ;
CREATE UNIQUE INDEX IF NOT EXISTS idx_students_source_id_unique ON students(source_id) ;
CREATE UNIQUE INDEX IF NOT EXISTS idx_parents_source_id_unique ON parents(source_id) ;
CREATE UNIQUE INDEX IF NOT EXISTS idx_subjects_source_id_unique ON subjects(source_id) ;
CREATE UNIQUE INDEX IF NOT EXISTS idx_issues_source_id_unique ON issues(source_id) ;

-- Non-unique indexes on source_id and p_id columns for faster JOINs
CREATE INDEX IF NOT EXISTS idx_assignments_source_id ON assignments(source_id) ;
CREATE INDEX IF NOT EXISTS idx_assignments_p_id2 ON assignments(p_id) WHERE p_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_assignment_sessions_source_id ON assignment_sessions(source_id) ;
CREATE INDEX IF NOT EXISTS idx_assignment_sessions_p_id2 ON assignment_sessions(p_id) WHERE p_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_emails_source_id ON emails(source_id) ;
CREATE INDEX IF NOT EXISTS idx_versions_source_id ON versions(source_id) ;
CREATE INDEX IF NOT EXISTS idx_students_source_id ON students(source_id) ;
CREATE INDEX IF NOT EXISTS idx_parents_source_id ON parents(source_id) ;
CREATE INDEX IF NOT EXISTS idx_subjects_source_id ON subjects(source_id) ;
CREATE INDEX IF NOT EXISTS idx_issues_source_id ON issues(source_id) ;

-- ============================================
-- DROP Scripts for Migration Indexes/Constraints
-- Uncomment and run if you need to remove these indexes
-- ============================================

/*
-- Drop unique indexes on source_id columns
DROP INDEX IF EXISTS idx_assignments_source_id_unique;
DROP INDEX IF EXISTS idx_assignment_sessions_source_id_unique;
DROP INDEX IF EXISTS idx_emails_source_id_unique;
DROP INDEX IF EXISTS idx_versions_source_id_unique;
DROP INDEX IF EXISTS idx_students_source_id_unique;
DROP INDEX IF EXISTS idx_parents_source_id_unique;
DROP INDEX IF EXISTS idx_subjects_source_id_unique;
DROP INDEX IF EXISTS idx_issues_source_id_unique;

-- Drop non-unique indexes on source_id columns
DROP INDEX IF EXISTS idx_assignments_source_id;
DROP INDEX IF EXISTS idx_assignments_p_id2;
DROP INDEX IF EXISTS idx_assignment_sessions_source_id;
DROP INDEX IF EXISTS idx_assignment_sessions_p_id2;
DROP INDEX IF EXISTS idx_emails_source_id;
DROP INDEX IF EXISTS idx_versions_source_id;
DROP INDEX IF EXISTS idx_students_source_id;
DROP INDEX IF EXISTS idx_parents_source_id;
DROP INDEX IF EXISTS idx_subjects_source_id;
DROP INDEX IF EXISTS idx_issues_source_id;
*/

