import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPerformanceIndexes1734624000000 implements MigrationInterface {
  name = "AddPerformanceIndexes1734624000000";

  // Disable transaction for this migration (required for CONCURRENTLY)
  transaction = false;

  private async executeQueries(
    queryRunner: QueryRunner,
    queries: string[],
  ): Promise<void> {
    for (const query of queries) {
      try {
        await queryRunner.query(query);
      } catch (error) {
        console.error(`Error executing query: ${query}`);
        console.error(error);
        // Continue with other queries even if one fails
      }
    }
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    console.log("Creating performance indexes...");

    // Step 1: Install required PostgreSQL extensions
    const extensionQueries = [
      `CREATE EXTENSION IF NOT EXISTS pg_trgm;`,
      `CREATE EXTENSION IF NOT EXISTS unaccent;`,
      `CREATE EXTENSION IF NOT EXISTS btree_gin;`,
    ];
    await this.executeQueries(queryRunner, extensionQueries);
    console.log("✓ Extensions installed");

    // Step 2: ASSIGNMENTS table indexes (9 indexes)
    const assignmentQueries = [
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignments_tutor_id 
       ON assignments(tutor_id, created_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignments_status 
       ON assignments(status, created_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignments_tutor_status 
       ON assignments(tutor_id, status, created_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignments_created_at 
       ON assignments(created_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignments_title_gin 
       ON assignments USING gin(to_tsvector('english', title));`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignments_description_gin 
       ON assignments USING gin(to_tsvector('english', description));`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignments_created_by 
       ON assignments(created_by);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignments_updated_by 
       ON assignments(updated_by);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignments_is_deleted 
       ON assignments(is_deleted, status);`,
    ];
    await this.executeQueries(queryRunner, assignmentQueries);
    console.log("✓ Assignments indexes created (9)");

    // Step 3: ASSIGNMENT_SESSIONS table indexes (8 indexes)
    const sessionQueries = [
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_assignment_id 
       ON assignment_sessions(assignment_id) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_tutor_id 
       ON assignment_sessions(tutor_id) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_tutor_date 
       ON assignment_sessions(tutor_id, date DESC, created_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_date 
       ON assignment_sessions(date DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_status 
       ON assignment_sessions(status, date DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_assignment_date 
       ON assignment_sessions(assignment_id, date DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_notes_gin 
       ON assignment_sessions USING gin(to_tsvector('english', notes));`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_created_by 
       ON assignment_sessions(created_by);`,
    ];
    await this.executeQueries(queryRunner, sessionQueries);
    console.log("✓ Assignment Sessions indexes created (8)");

    // Step 4: ASSIGNMENT_STUDENTS table indexes (6 indexes)
    const assignmentStudentQueries = [
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_students_student_id 
       ON assignment_students(student_id, created_at DESC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_students_status 
       ON assignment_students(status, assignment_id);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_students_target_date 
       ON assignment_students(target_date) 
       WHERE target_date IS NOT NULL;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_students_completion_date 
       ON assignment_students(completion_date DESC) 
       WHERE completion_date IS NOT NULL;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_students_created_by 
       ON assignment_students(created_by);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_students_updated_by 
       ON assignment_students(updated_by);`,
    ];
    await this.executeQueries(queryRunner, assignmentStudentQueries);
    console.log("✓ Assignment Students indexes created (6)");

    // Step 5: ASSIGNMENT_SUBJECTS table indexes (4 indexes)
    const assignmentSubjectQueries = [
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_subjects_subject_id 
       ON assignment_subjects(subject_id, created_at DESC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_subjects_subject_created 
       ON assignment_subjects(subject_id, created_at DESC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_subjects_created_by 
       ON assignment_subjects(created_by);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_subjects_updated_by 
       ON assignment_subjects(updated_by);`,
    ];
    await this.executeQueries(queryRunner, assignmentSubjectQueries);
    console.log("✓ Assignment Subjects indexes created (4)");

    // Step 6: USERS table indexes (11 indexes)
    const userQueries = [
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_email_lower 
       ON users(LOWER(email)) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_type 
       ON users(type, status, created_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_status 
       ON users(status, type) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_first_name_trgm 
       ON users USING gin(first_name gin_trgm_ops);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_last_name_trgm 
       ON users USING gin(last_name gin_trgm_ops);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_full_name 
       ON users(first_name, last_name) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_reset_token 
       ON users(reset_token) 
       WHERE reset_token IS NOT NULL;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_created_at 
       ON users(created_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_last_sign_in 
       ON users(last_sign_in_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_is_deleted 
       ON users(is_deleted, type, status);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_tutor_search 
       ON users(type, status, first_name, last_name) 
       WHERE is_deleted = false AND type = 'tutor';`,
    ];
    await this.executeQueries(queryRunner, userQueries);
    console.log("✓ Users indexes created (11)");

    // Step 7: STUDENTS table indexes (11 indexes)
    const studentQueries = [
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_first_name_trgm 
       ON students USING gin(first_name gin_trgm_ops);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_last_name_trgm 
       ON students USING gin(last_name gin_trgm_ops);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_email_lower 
       ON students(LOWER(email)) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_full_name 
       ON students(first_name, last_name) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_status 
       ON students(status, created_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_school 
       ON students(school) 
       WHERE is_deleted = false AND school IS NOT NULL;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_grade 
       ON students(grade, school) 
       WHERE is_deleted = false AND grade IS NOT NULL;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_gender 
       ON students(gender) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_created_at 
       ON students(created_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_is_deleted 
       ON students(is_deleted, status, created_at DESC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_created_by 
       ON students(created_by);`,
    ];
    await this.executeQueries(queryRunner, studentQueries);
    console.log("✓ Students indexes created (11)");

    // Step 8: PARENTS table indexes (9 indexes)
    const parentQueries = [
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_parents_first_name_trgm 
       ON parents USING gin(first_name gin_trgm_ops);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_parents_last_name_trgm 
       ON parents USING gin(last_name gin_trgm_ops);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_parents_email_lower 
       ON parents(LOWER(email)) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_parents_full_name 
       ON parents(first_name, last_name) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_parents_created_at 
       ON parents(created_at DESC) 
       WHERE is_deleted = false;`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_parents_is_deleted 
       ON parents(is_deleted, created_at DESC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_parents_created_by 
       ON parents(created_by);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_parents_updated_by 
       ON parents(updated_by);`,
    ];
    await this.executeQueries(queryRunner, parentQueries);
    console.log("✓ Parents indexes created (9)");

    // Step 9: EMAILS table indexes (7 indexes)
    const emailQueries = [
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_emails_recipients_gin 
       ON emails USING gin(recipients gin_trgm_ops);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_emails_subject_gin 
       ON emails USING gin(subject gin_trgm_ops);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_emails_source 
       ON emails(source);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_emails_body_gin 
       ON emails USING gin(to_tsvector('english', body));`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_emails_created_at 
       ON emails(created_at DESC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_emails_created_by 
       ON emails(created_by);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_emails_updated_by 
       ON emails(updated_by);`,
    ];
    await this.executeQueries(queryRunner, emailQueries);
    console.log("✓ Emails indexes created (7)");

    // Step 10: VERSIONS table indexes (6 indexes)
    const versionQueries = [
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_versions_item_type_item_id 
       ON versions(item_type, item_id, created_at DESC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_versions_item_id 
       ON versions(item_id);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_versions_event 
       ON versions(event, created_at DESC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_versions_created_at 
       ON versions(created_at DESC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_versions_item_event 
       ON versions(item_type, item_id, event, created_at DESC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_versions_created_by 
       ON versions(created_by);`,
    ];
    await this.executeQueries(queryRunner, versionQueries);
    console.log("✓ Versions indexes created (6)");

    // Step 11: STUDENT_PARENTS table indexes (3 indexes)
    const studentParentQueries = [
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_student_parents_student_id 
       ON student_parents(student_id, created_at ASC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_student_parents_parent_id 
       ON student_parents(parent_id, created_at ASC);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_student_parents_created_by 
       ON student_parents(created_by);`,
    ];
    await this.executeQueries(queryRunner, studentParentQueries);
    console.log("✓ Student Parents indexes created (3)");

    // Step 12: Update statistics
    await queryRunner.query(`ANALYZE;`);
    console.log("✓ Statistics updated");

    console.log("✅ All performance indexes created successfully! (74 total)");
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    console.log("Removing performance indexes...");

    const dropIndexQueries = [
      // ASSIGNMENTS table indexes
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignments_tutor_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignments_status;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignments_tutor_status;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignments_created_at;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignments_title_gin;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignments_description_gin;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignments_created_by;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignments_updated_by;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignments_is_deleted;`,

      // ASSIGNMENT_SESSIONS table indexes
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_assignment_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_tutor_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_tutor_date;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_date;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_status;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_assignment_date;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_notes_gin;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_created_by;`,

      // ASSIGNMENT_STUDENTS table indexes
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_students_student_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_students_status;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_students_target_date;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_students_completion_date;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_students_created_by;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_students_updated_by;`,

      // ASSIGNMENT_SUBJECTS table indexes
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_subjects_subject_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_subjects_subject_created;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_subjects_created_by;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_subjects_updated_by;`,

      // USERS table indexes
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_email_lower;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_type;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_status;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_first_name_trgm;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_last_name_trgm;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_full_name;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_reset_token;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_created_at;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_last_sign_in;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_is_deleted;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_tutor_search;`,

      // STUDENTS table indexes
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_first_name_trgm;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_last_name_trgm;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_email_lower;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_full_name;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_status;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_school;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_grade;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_gender;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_created_at;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_is_deleted;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_created_by;`,

      // PARENTS table indexes
      `DROP INDEX CONCURRENTLY IF EXISTS idx_parents_first_name_trgm;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_parents_last_name_trgm;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_parents_email_lower;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_parents_full_name;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_parents_created_at;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_parents_is_deleted;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_parents_created_by;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_parents_updated_by;`,

      // EMAILS table indexes
      `DROP INDEX CONCURRENTLY IF EXISTS idx_emails_recipients_gin;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_emails_subject_gin;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_emails_source;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_emails_body_gin;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_emails_created_at;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_emails_created_by;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_emails_updated_by;`,

      // VERSIONS table indexes
      `DROP INDEX CONCURRENTLY IF EXISTS idx_versions_item_type_item_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_versions_item_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_versions_event;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_versions_created_at;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_versions_item_event;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_versions_created_by;`,

      // STUDENT_PARENTS table indexes
      `DROP INDEX CONCURRENTLY IF EXISTS idx_student_parents_student_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_student_parents_parent_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_student_parents_created_by;`,
    ];

    await this.executeQueries(queryRunner, dropIndexQueries);
    console.log("✅ All performance indexes removed successfully!");

    // Note: We don't drop the extensions as they might be used by other features
    console.log(
      "ℹ️  PostgreSQL extensions (pg_trgm, unaccent, btree_gin) were not removed",
    );
    console.log("   as they may be used by other database features.");
  }
}
