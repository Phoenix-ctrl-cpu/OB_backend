import * as dotenv from "dotenv";
dotenv.config();

import { seedPermissionsAndRoles } from "./permissions-roles.seed";
import { seedCategories } from "./categories.seed";
import { seedAdminUser } from "./admin-user.seed";

/**
 * Main Seed Orchestrator
 *
 * This script runs all database seeds in the correct order:
 * 1. Permissions and Roles
 * 2. Categories
 * 3. Admin User
 *
 * Usage:
 * npm run seed
 *
 * Or run directly with ts-node:
 * npx ts-node src/database/seeds/index.ts
 */

async function runAllSeeds() {
  console.log("\n");
  console.log("═══════════════════════════════════════════════════════");
  console.log("🌱 CARDINAL EDUCATION - DATABASE SEEDING");
  console.log("═══════════════════════════════════════════════════════");
  console.log("\n");

  const startTime = Date.now();
  let successCount = 0;
  let failureCount = 0;

  try {
    // 1. Seed Permissions and Roles
    console.log("📍 STEP 1/3: Seeding Permissions and Roles...");
    console.log("───────────────────────────────────────────────────────");
    await seedPermissionsAndRoles();
    successCount++;
    console.log("\n");

    // 2. Seed Categories
    console.log("📍 STEP 2/3: Seeding Categories...");
    console.log("───────────────────────────────────────────────────────");
    await seedCategories();
    successCount++;
    console.log("\n");

    // 3. Seed Admin User
    console.log("📍 STEP 3/3: Seeding Admin User...");
    console.log("───────────────────────────────────────────────────────");
    await seedAdminUser();
    successCount++;
    console.log("\n");

    // Final Summary
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log("═══════════════════════════════════════════════════════");
    console.log("🎉 ALL SEEDS COMPLETED SUCCESSFULLY!");
    console.log("═══════════════════════════════════════════════════════");
    console.log(
      `✅ Successful: ${successCount}/${successCount + failureCount}`,
    );
    console.log(`❌ Failed: ${failureCount}/${successCount + failureCount}`);
    console.log(`⏱️  Duration: ${duration}s`);
    console.log("═══════════════════════════════════════════════════════");
    console.log("\n");
  } catch (error) {
    failureCount++;
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log("\n");
    console.log("═══════════════════════════════════════════════════════");
    console.log("❌ SEEDING FAILED");
    console.log("═══════════════════════════════════════════════════════");
    console.log(
      `✅ Successful: ${successCount}/${successCount + failureCount}`,
    );
    console.log(`❌ Failed: ${failureCount}/${successCount + failureCount}`);
    console.log(`⏱️  Duration: ${duration}s`);
    console.log("═══════════════════════════════════════════════════════");
    console.error("\n🔴 Error details:", error);
    console.log("\n");

    throw error;
  }
}

// Run the script if called directly
if (require.main === module) {
  (async () => {
    try {
      await runAllSeeds();
      console.log("✅ All seeds executed successfully");
      process.exit(0);
    } catch (error) {
      console.error("❌ Seeding process failed:", error);
      process.exit(1);
    }
  })();
}

export { runAllSeeds };
