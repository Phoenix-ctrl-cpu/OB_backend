import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBillingEmailToParents1734710400000 implements MigrationInterface {
  name = "AddBillingEmailToParents1734710400000";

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
      // Add billing_email column to parents table
      `ALTER TABLE parents ADD COLUMN IF NOT EXISTS billing_email VARCHAR(255)`,
    ];

    await this.executeQueries(queryRunner, queries);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const queries = [
      // Remove billing_email column from parents table
      `ALTER TABLE parents DROP COLUMN IF EXISTS billing_email`,
    ];

    await this.executeQueries(queryRunner, queries);
  }
}
