import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialDatabaseSchema1700000000000 implements MigrationInterface {
  name = "InitialDatabaseSchema1700000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable UUID extension
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Create the set_updated_at function
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION set_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = CURRENT_TIMESTAMP;
          RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    // Create the event trigger function
    await queryRunner.query(`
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
    `);

    // Create event trigger
    await queryRunner.query(
      `DROP EVENT TRIGGER IF EXISTS trg_auto_attach_updated_at`,
    );
    await queryRunner.query(`
      CREATE EVENT TRIGGER trg_auto_attach_updated_at
      ON ddl_command_end
      WHEN TAG IN ('CREATE TABLE')
      EXECUTE FUNCTION attach_updated_at_trigger();
    `);

    // Create roles table
    await queryRunner.query(`
      CREATE TABLE cardinals.roles (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name VARCHAR(50) UNIQUE NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID,
          updated_by UUID,
          is_deleted BOOLEAN DEFAULT FALSE
      )
    `);

    // Create permissions table
    await queryRunner.query(`
      CREATE TABLE cardinals.permissions (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name VARCHAR(100) UNIQUE NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID,
          updated_by UUID,
          is_deleted BOOLEAN DEFAULT FALSE
      )
    `);

    // Create role_permissions table
    await queryRunner.query(`
      CREATE TABLE cardinals.role_permissions (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          role_id UUID REFERENCES cardinals.roles(id) ON DELETE CASCADE,
          permission_id UUID REFERENCES cardinals.permissions(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID,
          updated_by UUID,
          UNIQUE (role_id, permission_id)
      )
    `);

    // Create users table with all fields including reset tokens
    await queryRunner.query(`
      CREATE TABLE cardinals.users (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          first_name VARCHAR(100) NOT NULL,
          last_name VARCHAR(100) NOT NULL,
          type VARCHAR(20) NOT NULL CHECK (type IN ('admin','master','connect','tutor')),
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
      )
    `);

    // Create user_roles table
    await queryRunner.query(`
      CREATE TABLE cardinals.user_roles (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          user_id UUID NOT NULL REFERENCES cardinals.users(id) ON DELETE CASCADE,
          role_id UUID NOT NULL REFERENCES cardinals.roles(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id),
          UNIQUE(user_id, role_id)
      )
    `);

    // Create user_details table
    await queryRunner.query(`
      CREATE TABLE cardinals.user_details (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          user_id UUID NOT NULL REFERENCES cardinals.users(id) ON DELETE CASCADE,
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
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id),
          UNIQUE(user_id)
      )
    `);

    // Create subjects table
    await queryRunner.query(`
      CREATE TABLE cardinals.subjects (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          name VARCHAR(100) UNIQUE NOT NULL,
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id)
      )
    `);

    // Create students table
    await queryRunner.query(`
      CREATE TABLE cardinals.students (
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
          date_of_birth DATE,
          status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','inactive','prospective')),
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id)
      )
    `);

    // Create assignments table
    await queryRunner.query(`
      CREATE TABLE cardinals.assignments (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          title VARCHAR(255) NOT NULL,
          description TEXT,
          duration INT,
          tutor_id UUID NOT NULL REFERENCES cardinals.users(id),
          status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','inactive','pending')),
          client_rate NUMERIC(10,2),
          tutor_rate NUMERIC(10,2),
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id)
      )
    `);

    // Create assignment_students table
    await queryRunner.query(`
      CREATE TABLE cardinals.assignment_students (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          assignment_id UUID NOT NULL REFERENCES cardinals.assignments(id) ON DELETE CASCADE,
          student_id UUID NOT NULL REFERENCES cardinals.students(id) ON DELETE CASCADE,
          status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','pending','completed')),
          target_date DATE,
          completion_date DATE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id),
          UNIQUE(assignment_id, student_id)
      )
    `);

    // Create assignment_subjects table
    await queryRunner.query(`
      CREATE TABLE cardinals.assignment_subjects (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          assignment_id UUID NOT NULL REFERENCES cardinals.assignments(id) ON DELETE CASCADE,
          subject_id UUID NOT NULL REFERENCES cardinals.subjects(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id),
          UNIQUE(assignment_id, subject_id)
      )
    `);

    // Create assignment_sessions table with duration and payment fields
    await queryRunner.query(`
      CREATE TABLE cardinals.assignment_sessions (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          assignment_id UUID REFERENCES cardinals.assignments(id),
          tutor_id UUID REFERENCES cardinals.users(id),
          date DATE,
          start_time TIME WITHOUT TIME ZONE,
          end_time TIME WITHOUT TIME ZONE,
          duration INTEGER,
          payment DECIMAL(10,2),
          notes TEXT,
          status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','cancelled','completed')),
          CHECK (start_time IS NULL OR end_time IS NULL OR end_time > start_time),
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id)
      )
    `);

    // Create parents table
    await queryRunner.query(`
      CREATE TABLE cardinals.parents (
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
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id)
      )
    `);

    // Create student_parents table
    await queryRunner.query(`
      CREATE TABLE cardinals.student_parents (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          student_id UUID NOT NULL REFERENCES cardinals.students(id) ON DELETE CASCADE,
          parent_id  UUID NOT NULL REFERENCES cardinals.parents(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id),
          UNIQUE(student_id, parent_id)
      )
    `);

    // Create students_subjects table
    await queryRunner.query(`
      CREATE TABLE cardinals.students_subjects (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          student_id UUID NOT NULL REFERENCES cardinals.students(id) ON DELETE CASCADE,
          subject_id UUID NOT NULL REFERENCES cardinals.subjects(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id),
          UNIQUE(student_id, subject_id)
      )
    `);

    // Create tutors_subjects table
    await queryRunner.query(`
      CREATE TABLE cardinals.tutors_subjects (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          tutor_id UUID NOT NULL REFERENCES cardinals.users(id) ON DELETE CASCADE,
          subject_id UUID NOT NULL REFERENCES cardinals.subjects(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id),
          UNIQUE(tutor_id, subject_id)
      )
    `);

    // Create emails table
    await queryRunner.query(`
      CREATE TABLE cardinals.emails (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          recipients TEXT,
          subject TEXT,
          body TEXT,
          source TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id)
      )
    `);

    // Create issues table
    await queryRunner.query(`
      CREATE TABLE cardinals.issues (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          title VARCHAR(100) NOT NULL,
          category VARCHAR(100) NOT NULL,
          description TEXT,
          is_deleted BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id)
      )
    `);

    // Create students_issues table
    await queryRunner.query(`
      CREATE TABLE cardinals.students_issues (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          student_id UUID NOT NULL REFERENCES cardinals.students(id) ON DELETE CASCADE,
          issue_id UUID NOT NULL REFERENCES cardinals.issues(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by UUID REFERENCES cardinals.users(id),
          updated_by UUID REFERENCES cardinals.users(id),
          UNIQUE(student_id, issue_id)
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop tables in reverse order
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.students_issues`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.issues`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.emails`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.tutors_subjects`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.students_subjects`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.student_parents`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.parents`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS cardinals.assignment_sessions`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS cardinals.assignment_subjects`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS cardinals.assignment_students`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.assignments`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.students`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.subjects`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.user_details`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.user_roles`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.users`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.role_permissions`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.permissions`);
    await queryRunner.query(`DROP TABLE IF EXISTS cardinals.roles`);

    // Drop functions and triggers
    await queryRunner.query(
      `DROP EVENT TRIGGER IF EXISTS trg_auto_attach_updated_at`,
    );
    await queryRunner.query(
      `DROP FUNCTION IF EXISTS attach_updated_at_trigger()`,
    );
    await queryRunner.query(`DROP FUNCTION IF EXISTS set_updated_at()`);
  }
}
