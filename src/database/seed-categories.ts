import { DataSource } from "typeorm";
import { getDatabaseConfig } from "../../resources/database.config";
import * as dotenv from "dotenv";
dotenv.config();

/**
 * Categories Seed Script
 *
 * This script populates the categories table with common issue categories
 * for the Cardinal Education Service
 *
 * Usage:
 * 1. npm run build
 * 2. node dist/src/database/seed-categories.js
 *
 * Or run directly with ts-node:
 * npx ts-node src/database/seed-categories.ts
 */

// Define the categories to be inserted
const CATEGORIES = [
  {
    name: "Technical",
    description: "Technical issues related to system functionality",
  },
  {
    name: "Account",
    description: "Issues related to user accounts and authentication",
  },
  {
    name: "Payment",
    description: "Payment and billing related issues",
  },
  {
    name: "Content",
    description: "Issues related to educational content",
  },
  {
    name: "Performance",
    description: "Performance and speed related issues",
  },
  {
    name: "Feature Request",
    description: "Requests for new features or enhancements",
  },
  {
    name: "Bug",
    description: "Software bugs and errors",
  },
  {
    name: "Other",
    description: "Other miscellaneous issues",
  },
];

async function seedCategories() {
  console.log("🚀 Starting categories seed script...");

  // Create data source
  const dataSource = new DataSource(getDatabaseConfig());

  try {
    // Initialize connection
    await dataSource.initialize();
    console.log("✅ Database connection established");

    // Get query runner
    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();

    console.log("📝 Inserting categories...");

    let insertedCount = 0;
    let updatedCount = 0;

    for (const category of CATEGORIES) {
      try {
        // Check if category already exists
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const existingCategory: [] = await queryRunner.query(
          "SELECT id FROM cardinals.categories WHERE name = $1",
          [category.name],
        );

        if (existingCategory.length > 0) {
          // Update existing category
          await queryRunner.query(
            `UPDATE cardinals.categories 
             SET description = $2, updated_at = CURRENT_TIMESTAMP, is_deleted = false 
             WHERE name = $1`,
            [category.name, category.description],
          );
          updatedCount++;
          console.log(`  🔄 Updated category: ${category.name}`);
        } else {
          // Insert new category
          await queryRunner.query(
            `INSERT INTO cardinals.categories (id, name, description, created_at, updated_at, is_deleted) 
             VALUES (uuid_generate_v4(), $1, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, false)`,
            [category.name, category.description],
          );
          insertedCount++;
          console.log(`  ➕ Inserted category: ${category.name}`);
        }
      } catch (error) {
        console.error(`❌ Error processing category ${category.name}:`, error);
      }
    }

    console.log("\n📊 SEED SCRIPT RESULTS:");
    console.log("=====================================================");
    console.log(`✅ Categories inserted: ${insertedCount}`);
    console.log(`🔄 Categories updated: ${updatedCount}`);
    console.log("=====================================================");

    // Display all categories
    console.log("\n📋 ALL CATEGORIES:");
    console.log("=====================================================");
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const allCategories: { name: string; description: string }[] =
      await queryRunner.query(
        "SELECT name, description FROM cardinals.categories WHERE is_deleted = false ORDER BY name",
      );
    allCategories.forEach((cat) => {
      console.log(`  • ${cat.name}: ${cat.description}`);
    });
    console.log("=====================================================");

    await queryRunner.release();
    console.log("🎉 Categories seed script completed successfully!");
  } catch (error) {
    console.error("❌ Error during categories seeding:", error);
    throw error;
  } finally {
    // Close connection
    if (dataSource.isInitialized) {
      await dataSource.destroy();
      console.log("🔌 Database connection closed");
    }
  }
}

// Run the script if called directly
if (require.main === module) {
  seedCategories()
    .then(() => {
      console.log("✅ Script execution completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Script execution failed:", error);
      process.exit(1);
    });
}

export { seedCategories, CATEGORIES };
