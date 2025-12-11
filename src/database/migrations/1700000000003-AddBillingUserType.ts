import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBillingUserType1700000000003 implements MigrationInterface {
  name = "AddBillingUserType1700000000003";

  private async executeQueries(
    queryRunner: QueryRunner,
    queries: string[],
  ): Promise<void> {
    for (const query of queries) {
      await queryRunner.query(query);
    }
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    // First, find the actual constraint name (it might be different)
    const constraintResult = (await queryRunner.query(`
      SELECT constraint_name 
      FROM information_schema.table_constraints 
      WHERE table_name = 'users' 
        AND constraint_type = 'CHECK' 
        AND constraint_name LIKE '%type%'
    `)) as Array<{ constraint_name: string }>;

    // Drop all type-related CHECK constraints
    for (const constraint of constraintResult) {
      await queryRunner.query(
        `ALTER TABLE users DROP CONSTRAINT IF EXISTS "${constraint.constraint_name}" CASCADE`,
      );
    }

    // Also try dropping with the expected name
    await queryRunner.query(
      `ALTER TABLE users DROP CONSTRAINT IF EXISTS users_type_check CASCADE`,
    );

    // Check for any invalid type values and fix them (set to 'Tutor' as default)
    await queryRunner.query(`
      UPDATE users 
      SET type = 'Tutor' 
      WHERE type IS NULL 
         OR type NOT IN ('Admin','Reader','Connect','Tutor','Billing')
    `);

    // Add new CHECK constraint that includes 'Billing'
    await queryRunner.query(`
      ALTER TABLE users ADD CONSTRAINT users_type_check 
      CHECK (type IN ('Admin','Reader','Connect','Tutor','Billing'))
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const queries = [
      // Drop the updated CHECK constraint
      `ALTER TABLE users DROP CONSTRAINT IF EXISTS users_type_check`,

      // Restore the original CHECK constraint without 'Billing'
      `ALTER TABLE users ADD CONSTRAINT users_type_check 
       CHECK (type IN ('Admin','Reader','Connect','Tutor'))`,
    ];

    await this.executeQueries(queryRunner, queries);
  }
}
