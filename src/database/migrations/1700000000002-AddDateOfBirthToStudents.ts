import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDateOfBirthToStudents1700000000002
  implements MigrationInterface
{
  name = "AddDateOfBirthToStudents1700000000002";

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
      // Add date_of_birth column to students table
      `ALTER TABLE students ADD COLUMN IF NOT EXISTS date_of_birth DATE`,
    ];

    await this.executeQueries(queryRunner, queries);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const queries = [
      // Remove date_of_birth column from students table
      `ALTER TABLE students DROP COLUMN IF EXISTS date_of_birth`,
    ];

    await this.executeQueries(queryRunner, queries);
  }
}
