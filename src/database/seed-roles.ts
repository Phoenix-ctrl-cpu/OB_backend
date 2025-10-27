import { DataSource } from "typeorm";
import { getDatabaseConfig } from "../../resources/database.config";
import * as dotenv from "dotenv";
dotenv.config();

/**
 * Roles Seed Script
 *
 * This script populates the roles table with common roles
 * for the Cardinal Education Service
 *
 * Usage:
 * 1. npm run build
 * 2. node dist/src/database/seed-roles.js
 *
 * Or run directly with ts-node:
 * npx ts-node src/database/seed-roles.ts
 */

// Define the roles to be inserted
const ROLES = [
  {
    name: "admin",
    description: "General administrative access, user management",
  },
  { name: "master", description: "Master user, can manage all other users" },
  {
    name: "connect",
    description: "Connect user, can manage connections and communications",
  },
  { name: "tutor", description: "Basic tutoring permissions" },
];

async function seedRoles() {
  console.log("🚀 Starting roles seed script...");

  // Create data source
  const dataSource = new DataSource(getDatabaseConfig());

  try {
    // Initialize connection
    await dataSource.initialize();
    console.log("✅ Database connection established");

    // Get repository (we'll use raw SQL since we don't have Role entity yet)
    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();

    console.log("📝 Inserting roles...");

    let insertedCount = 0;
    let updatedCount = 0;

    for (const role of ROLES) {
      try {
        // Check if role already exists
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const existingRole: [] = await queryRunner.query(
          "SELECT id FROM cardinals.roles WHERE name = $1",
          [role.name],
        );

        if (existingRole.length > 0) {
          // Update existing role
          await queryRunner.query(
            `UPDATE cardinals.roles 
             SET updated_at = CURRENT_TIMESTAMP, is_deleted = false 
             WHERE name = $1`,
            [role.name],
          );
          updatedCount++;
          console.log(`  🔄 Updated role: ${role.name}`);
        } else {
          // Insert new role
          await queryRunner.query(
            `INSERT INTO cardinals.roles (id, name, created_at, updated_at, is_deleted) 
             VALUES (uuid_generate_v4(), $1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, false)`,
            [role.name],
          );
          insertedCount++;
          console.log(`  ➕ Inserted role: ${role.name}`);
        }
      } catch (error) {
        console.error(`  ❌ Error processing role ${role.name}:`, error);
      }
    }

    console.log("\n📊 SEED SCRIPT RESULTS:");
    console.log("=====================================================");
    console.log(`✅ Roles inserted: ${insertedCount}`);
    console.log(`🔄 Roles updated: ${updatedCount}`);
    console.log("=====================================================");

    // Display all roles
    console.log("\n📋 ALL ROLES:");
    console.log("=====================================================");

    await queryRunner.release();
    console.log("🎉 Roles seed script completed successfully!");
  } catch (error) {
    console.error("❌ Error during roles seeding:", error);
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
  seedRoles()
    .then(() => {
      console.log("✅ Script execution completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Script execution failed:", error);
      process.exit(1);
    });
}

export { seedRoles, ROLES };
