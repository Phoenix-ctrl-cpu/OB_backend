import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Helper class to reduce console.log duplication in migrations
 */
class MigrationLogger {
  static logStep(step: string): void {
    console.log(`📝 ${step}...`);
  }

  static logSuccess(step: string): void {
    console.log(`✅ ${step}`);
  }

  static logStart(name: string): void {
    console.log(`🚀 Starting ${name}...`);
  }

  static logComplete(name: string): void {
    console.log(`🎉 ${name} completed successfully!`);
  }

  static logRevert(name: string): void {
    console.log(`🔄 Reverting ${name}...`);
  }
}

export class AddCategoryTable1700000000001 implements MigrationInterface {
  private async executeQueriesWithLogging(
    queryRunner: QueryRunner,
    steps: Array<{ message: string; query: string }>,
  ): Promise<void> {
    for (const step of steps) {
      MigrationLogger.logStep(step.message);
      await queryRunner.query(step.query);
      MigrationLogger.logSuccess(`${step.message} completed`);
    }
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    MigrationLogger.logStart("Category Table Migration");

    const steps = [
      {
        message: "Creating categories table",
        query: `
          CREATE TABLE IF NOT EXISTS categories (
            id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
            name VARCHAR(100) NOT NULL UNIQUE,
            description TEXT,
            is_deleted BOOLEAN DEFAULT FALSE NOT NULL,
            created_by UUID,
            updated_by UUID,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
          );
        `,
      },
      {
        message: "Adding category_id column to issues table",
        query: `
          ALTER TABLE issues 
          ADD COLUMN IF NOT EXISTS category_id UUID;
        `,
      },
      {
        message: "Migrating existing categories",
        query: `
          INSERT INTO categories (name, description, created_at, updated_at)
          SELECT DISTINCT 
            category, 
            'Migrated from legacy issues', 
            CURRENT_TIMESTAMP, 
            CURRENT_TIMESTAMP
          FROM issues
          WHERE category IS NOT NULL 
            AND category != ''
          ON CONFLICT (name) DO NOTHING;
        `,
      },
      {
        message: "Updating issues with category_id references",
        query: `
          UPDATE issues i
          SET category_id = c.id
          FROM categories c
          WHERE i.category = c.name
            AND i.category IS NOT NULL 
            AND i.category != '';
        `,
      },
      {
        message: "Adding foreign key constraint",
        query: `
          ALTER TABLE issues
          ADD CONSTRAINT fk_issues_category
          FOREIGN KEY (category_id)
          REFERENCES categories(id)
          ON DELETE SET NULL;
        `,
      },
      {
        message: "Dropping old category column",
        query: `
          ALTER TABLE issues
          DROP COLUMN IF EXISTS category;
        `,
      },
      {
        message: "Making category_id NOT NULL",
        query: `
          ALTER TABLE issues
          ALTER COLUMN category_id SET NOT NULL;
        `,
      },
    ];

    await this.executeQueriesWithLogging(queryRunner, steps);

    MigrationLogger.logComplete("Category Table Migration");
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    MigrationLogger.logRevert("Category Table Migration");

    const steps = [
      {
        message: "Adding back category column",
        query: `
          ALTER TABLE issues
          ADD COLUMN category VARCHAR(100);
        `,
      },
      {
        message: "Restoring category strings",
        query: `
          UPDATE issues i
          SET category = c.name
          FROM categories c
          WHERE i.category_id = c.id;
        `,
      },
      {
        message: "Dropping foreign key constraint",
        query: `
          ALTER TABLE issues
          DROP CONSTRAINT IF EXISTS fk_issues_category;
        `,
      },
      {
        message: "Dropping category_id column",
        query: `
          ALTER TABLE issues
          DROP COLUMN IF EXISTS category_id;
        `,
      },
      {
        message: "Dropping categories table",
        query: `
          DROP TABLE IF EXISTS categories;
        `,
      },
    ];

    await this.executeQueriesWithLogging(queryRunner, steps);

    MigrationLogger.logSuccess(
      "Category Table Migration reverted successfully!",
    );
  }
}
