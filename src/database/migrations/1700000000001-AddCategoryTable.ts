import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCategoryTable1700000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    console.log("🚀 Starting Category Table Migration...");

    // 1. Create categories table
    console.log("📝 Creating categories table...");
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS cardinals.categories (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        is_deleted BOOLEAN DEFAULT FALSE NOT NULL,
        created_by UUID,
        updated_by UUID,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `);
    console.log("✅ Categories table created");

    // 2. Add category_id column to issues table (nullable for now)
    console.log("📝 Adding category_id column to issues table...");
    await queryRunner.query(`
      ALTER TABLE cardinals.issues 
      ADD COLUMN IF NOT EXISTS category_id UUID;
    `);
    console.log("✅ category_id column added");

    // 3. Insert default categories from existing issue categories
    console.log("📝 Migrating existing categories...");
    await queryRunner.query(`
      INSERT INTO cardinals.categories (name, description, created_at, updated_at)
      SELECT DISTINCT 
        category, 
        'Migrated from legacy issues', 
        CURRENT_TIMESTAMP, 
        CURRENT_TIMESTAMP
      FROM cardinals.issues
      WHERE category IS NOT NULL 
        AND category != ''
      ON CONFLICT (name) DO NOTHING;
    `);
    console.log("✅ Existing categories migrated");

    // 4. Update issues to reference category_id instead of category string
    console.log("📝 Updating issues with category_id references...");
    await queryRunner.query(`
      UPDATE cardinals.issues i
      SET category_id = c.id
      FROM cardinals.categories c
      WHERE i.category = c.name
        AND i.category IS NOT NULL 
        AND i.category != '';
    `);
    console.log("✅ Issues updated with category_id");

    // 5. Add foreign key constraint
    console.log("📝 Adding foreign key constraint...");
    await queryRunner.query(`
      ALTER TABLE cardinals.issues
      ADD CONSTRAINT fk_issues_category
      FOREIGN KEY (category_id)
      REFERENCES cardinals.categories(id)
      ON DELETE SET NULL;
    `);
    console.log("✅ Foreign key constraint added");

    // 6. Drop the old category column
    console.log("📝 Dropping old category column...");
    await queryRunner.query(`
      ALTER TABLE cardinals.issues
      DROP COLUMN IF EXISTS category;
    `);
    console.log("✅ Old category column dropped");

    // 7. Make category_id NOT NULL (only if all issues have been migrated)
    console.log("📝 Making category_id NOT NULL...");
    await queryRunner.query(`
      ALTER TABLE cardinals.issues
      ALTER COLUMN category_id SET NOT NULL;
    `);
    console.log("✅ category_id set to NOT NULL");

    console.log("🎉 Category Table Migration completed successfully!");
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    console.log("🔄 Reverting Category Table Migration...");

    // 1. Add back the category string column
    console.log("📝 Adding back category column...");
    await queryRunner.query(`
      ALTER TABLE cardinals.issues
      ADD COLUMN category VARCHAR(100);
    `);

    // 2. Populate category string from categories table
    console.log("📝 Restoring category strings...");
    await queryRunner.query(`
      UPDATE cardinals.issues i
      SET category = c.name
      FROM cardinals.categories c
      WHERE i.category_id = c.id;
    `);

    // 3. Drop foreign key constraint
    console.log("📝 Dropping foreign key constraint...");
    await queryRunner.query(`
      ALTER TABLE cardinals.issues
      DROP CONSTRAINT IF EXISTS fk_issues_category;
    `);

    // 4. Drop category_id column
    console.log("📝 Dropping category_id column...");
    await queryRunner.query(`
      ALTER TABLE cardinals.issues
      DROP COLUMN IF EXISTS category_id;
    `);

    // 5. Drop categories table
    console.log("📝 Dropping categories table...");
    await queryRunner.query(`
      DROP TABLE IF EXISTS cardinals.categories;
    `);

    console.log("✅ Category Table Migration reverted successfully!");
  }
}
