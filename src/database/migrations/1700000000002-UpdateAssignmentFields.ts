import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateAssignmentFields1700000000002 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Remove duration column from assignments table
    await queryRunner.query(
      `ALTER TABLE assignments DROP COLUMN IF EXISTS duration`,
    );

    // Make title column nullable
    await queryRunner.query(
      `ALTER TABLE assignments ALTER COLUMN title DROP NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE assignments SET title = 'Untitled' WHERE title IS NULL`,
    );

    // Restore duration as nullable to match prior schema
    await queryRunner.query(
      `ALTER TABLE assignments ADD COLUMN IF NOT EXISTS duration INT NULL`,
    );
  }
}
