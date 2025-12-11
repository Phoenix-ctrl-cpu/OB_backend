import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSourceIdToAllTables1700000000001 implements MigrationInterface {
  name = "AddSourceIdToAllTables1700000000001";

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
      // Add source_id to roles table
      `ALTER TABLE roles ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to permissions table
      `ALTER TABLE permissions ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to role_permissions table
      `ALTER TABLE role_permissions ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to users table
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to user_roles table
      `ALTER TABLE user_roles ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to user_details table
      `ALTER TABLE user_details ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to subjects table
      `ALTER TABLE subjects ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to students table
      `ALTER TABLE students ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to categories table
      `ALTER TABLE categories ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to issues table
      `ALTER TABLE issues ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to assignments table
      `ALTER TABLE assignments ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to assignment_students table
      `ALTER TABLE assignment_students ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to assignment_subjects table
      `ALTER TABLE assignment_subjects ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to assignment_sessions table
      `ALTER TABLE assignment_sessions ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to versions table
      `ALTER TABLE versions ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to parents table
      `ALTER TABLE parents ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to student_parents table
      `ALTER TABLE student_parents ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to students_subjects table
      `ALTER TABLE students_subjects ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to tutors_subjects table
      `ALTER TABLE tutors_subjects ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to emails table
      `ALTER TABLE emails ADD COLUMN IF NOT EXISTS source_id INTEGER`,

      // Add source_id to students_issues table
      `ALTER TABLE students_issues ADD COLUMN IF NOT EXISTS source_id INTEGER`,
    ];

    await this.executeQueries(queryRunner, queries);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const queries = [
      // Remove source_id from all tables (reverse order)
      `ALTER TABLE students_issues DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE emails DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE tutors_subjects DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE students_subjects DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE student_parents DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE parents DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE versions DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE assignment_sessions DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE assignment_subjects DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE assignment_students DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE assignments DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE issues DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE categories DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE students DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE subjects DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE user_details DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE user_roles DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE users DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE role_permissions DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE permissions DROP COLUMN IF EXISTS source_id`,
      `ALTER TABLE roles DROP COLUMN IF EXISTS source_id`,
    ];

    await this.executeQueries(queryRunner, queries);
  }
}
