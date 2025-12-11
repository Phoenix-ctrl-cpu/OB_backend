import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialDatabaseSchema1700000000000 implements MigrationInterface {
  name = "InitialDatabaseSchema1700000000000";

  private async executeQueries(
    queryRunner: QueryRunner,
    queries: string[],
  ): Promise<void> {
    for (const query of queries) {
      await queryRunner.query(query);
    }
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    const queries = [
      // Enable UUID extension
      `CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`,

      // Create the set_updated_at function
      `CREATE OR REPLACE FUNCTION set_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = CURRENT_TIMESTAMP;
          RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;`,

      // Create the event trigger function
      `CREATE OR REPLACE FUNCTION attach_updated_at_trigger()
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
      $$ LANGUAGE plpgsql;`,

      // Drop and create event trigger
      `DROP EVENT TRIGGER IF EXISTS trg_auto_attach_updated_at`,
      `CREATE EVENT TRIGGER trg_auto_attach_updated_at
      ON ddl_command_end
      WHEN TAG IN ('CREATE TABLE')
      EXECUTE FUNCTION attach_updated_at_trigger();`,

      // Create roles table
      `CREATE TABLE roles (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name VARCHAR(50) UNIQUE NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID,
          updated_by UUID,
          is_deleted BOOLEAN DEFAULT FALSE
      )`,

      // Create permissions table
      `CREATE TABLE permissions (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name VARCHAR(100) UNIQUE NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID,
          updated_by UUID,
          is_deleted BOOLEAN DEFAULT FALSE
      )`,

      // Create role_permissions table
      `CREATE TABLE role_permissions (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
          permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID,
          updated_by UUID,
          UNIQUE (role_id, permission_id)
      )`,

      // Create users table with all fields including reset tokens
      `CREATE TABLE users (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          first_name VARCHAR(100) NOT NULL,
          last_name VARCHAR(100) NOT NULL,
          type VARCHAR(20) NOT NULL CHECK (type IN ('Admin','Reader','Connect','Tutor')),
          status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','inactive','suspended','pending')),
          sign_in_count INT DEFAULT 0,
          current_sign_in_at TIMESTAMPTZ,
          last_sign_in_at TIMESTAMPTZ,
          current_sign_in_ip VARCHAR(50),
          last_sign_in_ip VARCHAR(50),
          reset_token VARCHAR(255),
          reset_token_expiry TIMESTAMP,
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID,
          updated_by UUID
      )`,

      // Create user_roles table
      `CREATE TABLE user_roles (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id),
          UNIQUE(user_id, role_id)
      )`,

      // Create user_details table
      `CREATE TABLE user_details (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          gender VARCHAR(20),
          date_of_birth DATE CHECK (date_of_birth IS NULL OR date_of_birth <= CURRENT_DATE),
          secondary_email VARCHAR(255),
          mobile_phone VARCHAR(20),
          home_phone VARCHAR(20),
          work_phone VARCHAR(20),
          street VARCHAR(255),
          city VARCHAR(100),
          state VARCHAR(100),
          zip VARCHAR(20),
          high_school VARCHAR(255),
          undergrad_university VARCHAR(255),
          major VARCHAR(100),
          minor VARCHAR(100),
          school VARCHAR(255),
          grade VARCHAR(50),
          hourly_rate NUMERIC(10,2),
          notes TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id),
          UNIQUE(user_id)
      )`,

      // Create subjects table
      `CREATE TABLE subjects (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name VARCHAR(100) UNIQUE NOT NULL,
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id)
      )`,

      // Create students table (with graduation_year instead of date_of_birth)
      `CREATE TABLE students (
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
      )`,

      // Create categories table
      `CREATE TABLE categories (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name VARCHAR(100) UNIQUE NOT NULL,
          description TEXT,
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID,
          updated_by UUID
      )`,

      // Create issues table (with category_id instead of category string)
      `CREATE TABLE issues (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          title VARCHAR(100) NOT NULL,
          category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
          description TEXT,
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id)
      )`,

      // Create sequences for p_id fields
      `CREATE SEQUENCE IF NOT EXISTS assignments_p_id_seq START WITH 27500`,
      `CREATE SEQUENCE IF NOT EXISTS assignment_sessions_p_id_seq START WITH 27500`,

      // Create assignments table (without duration, title nullable, with p_id)
      `CREATE TABLE assignments (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          p_id INTEGER NOT NULL DEFAULT nextval('assignments_p_id_seq') UNIQUE,
          title VARCHAR(255),
          description TEXT,
          tutor_id UUID NOT NULL REFERENCES users(id),
          status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','inactive','pending')),
          client_rate NUMERIC(10,2),
          tutor_rate NUMERIC(10,2),
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id)
      )`,

      // Create index for assignments p_id
      `CREATE UNIQUE INDEX IDX_assignments_p_id ON assignments (p_id)`,

      // Create assignment_students table
      `CREATE TABLE assignment_students (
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
      )`,

      // Create assignment_subjects table
      `CREATE TABLE assignment_subjects (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
          subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id),
          UNIQUE(assignment_id, subject_id)
      )`,

      // Create assignment_sessions table (with client_payment and tutor_payment, no end_time check, with p_id)
      `CREATE TABLE assignment_sessions (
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
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id)
      )`,

      // Create index for assignment_sessions p_id
      `CREATE UNIQUE INDEX IDX_assignment_sessions_p_id ON assignment_sessions (p_id)`,

      // Create versions table
      `CREATE TABLE versions (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          item_type VARCHAR(50) NOT NULL,
          item_id UUID NOT NULL,
          event VARCHAR(20) DEFAULT 'update',
          object JSONB NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
      )`,

      // Create indexes for versions table
      `CREATE INDEX IDX_versions_item_type_item_id ON versions(item_type, item_id)`,
      `CREATE INDEX IDX_versions_item_id ON versions(item_id)`,
      `CREATE INDEX IDX_versions_created_at ON versions(created_at)`,
      `CREATE INDEX IDX_versions_event ON versions(event)`,

      // Create parents table
      `CREATE TABLE parents (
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
      )`,

      // Create student_parents table
      `CREATE TABLE student_parents (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
          parent_id  UUID NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id),
          UNIQUE(student_id, parent_id)
      )`,

      // Create students_subjects table
      `CREATE TABLE students_subjects (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
          subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id),
          UNIQUE(student_id, subject_id)
      )`,

      // Create tutors_subjects table
      `CREATE TABLE tutors_subjects (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          tutor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id),
          UNIQUE(tutor_id, subject_id)
      )`,

      // Create emails table
      `CREATE TABLE emails (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          recipients TEXT,
          subject TEXT,
          body TEXT,
          source TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id)
      )`,

      // Create students_issues table
      `CREATE TABLE students_issues (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
          issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES users(id),
          updated_by UUID REFERENCES users(id),
          UNIQUE(student_id, issue_id)
      )`,
    ];

    await this.executeQueries(queryRunner, queries);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const queries = [
      // Drop tables in reverse order
      `DROP TABLE IF EXISTS students_issues`,
      `DROP TABLE IF EXISTS issues`,
      `DROP TABLE IF EXISTS categories`,
      `DROP TABLE IF EXISTS emails`,
      `DROP TABLE IF EXISTS tutors_subjects`,
      `DROP TABLE IF EXISTS students_subjects`,
      `DROP TABLE IF EXISTS student_parents`,
      `DROP TABLE IF EXISTS parents`,
      `DROP INDEX IF EXISTS IDX_versions_event`,
      `DROP INDEX IF EXISTS IDX_versions_created_at`,
      `DROP INDEX IF EXISTS IDX_versions_item_id`,
      `DROP INDEX IF EXISTS IDX_versions_item_type_item_id`,
      `DROP TABLE IF EXISTS versions`,
      `DROP INDEX IF EXISTS IDX_assignment_sessions_p_id`,
      `DROP TABLE IF EXISTS assignment_sessions`,
      `DROP TABLE IF EXISTS assignment_subjects`,
      `DROP TABLE IF EXISTS assignment_students`,
      `DROP INDEX IF EXISTS IDX_assignments_p_id`,
      `DROP TABLE IF EXISTS assignments`,
      `DROP SEQUENCE IF EXISTS assignment_sessions_p_id_seq`,
      `DROP SEQUENCE IF EXISTS assignments_p_id_seq`,
      `DROP TABLE IF EXISTS students`,
      `DROP TABLE IF EXISTS subjects`,
      `DROP TABLE IF EXISTS user_details`,
      `DROP TABLE IF EXISTS user_roles`,
      `DROP TABLE IF EXISTS users`,
      `DROP TABLE IF EXISTS role_permissions`,
      `DROP TABLE IF EXISTS permissions`,
      `DROP TABLE IF EXISTS roles`,

      // Drop functions and triggers
      `DROP EVENT TRIGGER IF EXISTS trg_auto_attach_updated_at`,
      `DROP FUNCTION IF EXISTS attach_updated_at_trigger()`,
      `DROP FUNCTION IF EXISTS set_updated_at()`,
    ];

    await this.executeQueries(queryRunner, queries);
  }
}
