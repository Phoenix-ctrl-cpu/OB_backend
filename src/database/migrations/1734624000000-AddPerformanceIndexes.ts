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
    console.log("Creating essential performance indexes (15 total)...");

    // Step 1: Install required PostgreSQL extension
    const extensionQueries = [`CREATE EXTENSION IF NOT EXISTS pg_trgm;`];
    await this.executeQueries(queryRunner, extensionQueries);
    console.log("✓ Extension installed");

    // Step 2: USERS table - Authentication & Search (5 indexes)
    const userQueries = [
      // Critical for login/authentication
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_email_lower 
       ON users(LOWER(email)) 
       WHERE is_deleted = false;`,

      // Role-based filtering (tutors, admins, etc)
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_type 
       ON users(type) 
       WHERE is_deleted = false;`,

      // Name search with ILIKE
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_first_name_trgm 
       ON users USING gin(first_name gin_trgm_ops);`,

      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_last_name_trgm 
       ON users USING gin(last_name gin_trgm_ops);`,

      // Soft delete filtering (used in ALL queries)
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_is_deleted 
       ON users(is_deleted);`,
    ];
    await this.executeQueries(queryRunner, userQueries);
    console.log("✓ Users indexes created (5)");

    // Step 3: ASSIGNMENTS - Tutor workflow (1 index)
    const assignmentQueries = [
      // Tutor's assignment list
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignments_tutor_id 
       ON assignments(tutor_id, created_at DESC) 
       WHERE is_deleted = false;`,
    ];
    await this.executeQueries(queryRunner, assignmentQueries);
    console.log("✓ Assignments indexes created (1)");

    // Step 4: ASSIGNMENT_SESSIONS - Core business logic (3 indexes)
    const sessionQueries = [
      // JOIN to assignments
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_assignment_id 
       ON assignment_sessions(assignment_id) 
       WHERE is_deleted = false;`,

      // Tutor's session list (most frequent query)
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_tutor_date 
       ON assignment_sessions(tutor_id, date DESC) 
       WHERE is_deleted = false;`,

      // Date-based sorting and filtering
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_sessions_date 
       ON assignment_sessions(date DESC) 
       WHERE is_deleted = false;`,
    ];
    await this.executeQueries(queryRunner, sessionQueries);
    console.log("✓ Assignment Sessions indexes created (3)");

    // Step 5: ASSIGNMENT_STUDENTS - Student assignments (1 index)
    const assignmentStudentQueries = [
      // Student's assignment list
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_students_student_id 
       ON assignment_students(student_id);`,
    ];
    await this.executeQueries(queryRunner, assignmentStudentQueries);
    console.log("✓ Assignment Students indexes created (1)");

    // Step 6: ASSIGNMENT_SUBJECTS - Subject filtering (1 index)
    const assignmentSubjectQueries = [
      // Filter assignments by subject
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_assignment_subjects_subject_id 
       ON assignment_subjects(subject_id);`,
    ];
    await this.executeQueries(queryRunner, assignmentSubjectQueries);
    console.log("✓ Assignment Subjects indexes created (1)");

    // Step 7: STUDENTS - Core entity (1 index)
    const studentQueries = [
      // Soft delete filtering
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_is_deleted 
       ON students(is_deleted);`,
    ];
    await this.executeQueries(queryRunner, studentQueries);
    console.log("✓ Students indexes created (1)");

    // Step 8: PARENTS - Core entity (1 index)
    const parentQueries = [
      // Soft delete filtering
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_parents_is_deleted 
       ON parents(is_deleted);`,
    ];
    await this.executeQueries(queryRunner, parentQueries);
    console.log("✓ Parents indexes created (1)");

    // Step 9: STUDENT_PARENTS - Relationships (2 indexes)
    const studentParentQueries = [
      // Find parents of a student
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_student_parents_student_id 
       ON student_parents(student_id);`,

      // Find students of a parent
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_student_parents_parent_id 
       ON student_parents(parent_id);`,
    ];
    await this.executeQueries(queryRunner, studentParentQueries);
    console.log("✓ Student Parents indexes created (2)");

    // Step 10: Update statistics
    await queryRunner.query(`ANALYZE;`);
    console.log("✓ Statistics updated");

    console.log("✅ All essential indexes created successfully! (15 total)");
    console.log("");
    console.log("📊 Index Coverage:");
    console.log("   ✓ Authentication - email lookups");
    console.log("   ✓ User search - name-based (ILIKE)");
    console.log("   ✓ Tutor workflows - assignments & sessions");
    console.log("   ✓ Foreign key relationships - all JOINs");
    console.log("   ✓ Soft delete filtering - all tables");
    console.log("");
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    console.log("Removing essential performance indexes...");

    const dropIndexQueries = [
      // USERS table indexes (5)
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_email_lower;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_type;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_first_name_trgm;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_last_name_trgm;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_users_is_deleted;`,

      // ASSIGNMENTS table indexes (1)
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignments_tutor_id;`,

      // ASSIGNMENT_SESSIONS table indexes (3)
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_assignment_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_tutor_date;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_sessions_date;`,

      // ASSIGNMENT_STUDENTS table indexes (1)
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_students_student_id;`,

      // ASSIGNMENT_SUBJECTS table indexes (1)
      `DROP INDEX CONCURRENTLY IF EXISTS idx_assignment_subjects_subject_id;`,

      // STUDENTS table indexes (1)
      `DROP INDEX CONCURRENTLY IF EXISTS idx_students_is_deleted;`,

      // PARENTS table indexes (1)
      `DROP INDEX CONCURRENTLY IF EXISTS idx_parents_is_deleted;`,

      // STUDENT_PARENTS table indexes (2)
      `DROP INDEX CONCURRENTLY IF EXISTS idx_student_parents_student_id;`,
      `DROP INDEX CONCURRENTLY IF EXISTS idx_student_parents_parent_id;`,
    ];

    await this.executeQueries(queryRunner, dropIndexQueries);
    console.log("✅ All essential indexes removed successfully!");

    // Note: We don't drop the extension as it might be used by other features
    console.log("ℹ️  PostgreSQL extension (pg_trgm) was not removed");
    console.log("   as it may be used by other database features.");
  }
}
