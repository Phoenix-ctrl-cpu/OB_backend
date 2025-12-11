import { DataSource } from "typeorm";
import { getDatabaseConfig } from "../../../resources/database.config";
import * as bcryptLib from "bcrypt";
import * as dotenv from "dotenv";
dotenv.config();

/**
 * Admin User Seed Script
 *
 * This script creates an admin user and assigns the admin role
 * for the Cardinal Education Service
 *
 * Usage:
 * 1. npm run build
 * 2. node dist/src/database/seed-admin-user.js
 *
 * Or run directly with ts-node:
 * npx ts-node src/database/seed-admin-user.ts
 *
 * Or use the npm script:
 * npm run seed:admin
 */

// Type definitions for bcrypt
interface BcryptModule {
  hash(data: string, saltOrRounds: string | number): Promise<string>;
  compare(data: string, encrypted: string): Promise<boolean>;
}

// Type-safe bcrypt wrapper
const bcrypt = bcryptLib as BcryptModule;

// Define the admin user to be inserted
// You can modify these values as needed
const ADMIN_USER = {
  email: "admin@cardinaleducation.com",
  password: "Admin@123", // This will be hashed before inserting
  firstName: "Admin",
  lastName: "User",
  type: "Admin",
  status: "active",
};

async function seedAdminUser() {
  console.log("🚀 Starting admin user seed script...");

  // Create data source
  const dataSource = new DataSource(getDatabaseConfig());

  try {
    // Initialize connection
    await dataSource.initialize();
    console.log("✅ Database connection established");

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();

    console.log("📝 Processing admin user...");

    // Hash the password
    console.log("🔐 Hashing password...");
    const hashedPassword = await bcrypt.hash(ADMIN_USER.password, 10);

    let userId: string;
    let isNewUser = false;

    // Check if user already exists
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const existingUser: { id: string; email: string }[] =
      await queryRunner.query("SELECT id, email FROM users WHERE email = $1", [
        ADMIN_USER.email,
      ]);

    if (existingUser.length > 0) {
      // User exists, update if needed
      userId = existingUser[0].id;
      await queryRunner.query(
        `UPDATE users 
         SET password_hash = $1, 
             first_name = $2, 
             last_name = $3, 
             type = $4, 
             status = $5,
             is_deleted = false,
             updated_at = CURRENT_TIMESTAMP
         WHERE email = $6`,
        [
          hashedPassword,
          ADMIN_USER.firstName,
          ADMIN_USER.lastName,
          ADMIN_USER.type,
          ADMIN_USER.status,
          ADMIN_USER.email,
        ],
      );
      console.log(`  🔄 Updated existing user: ${ADMIN_USER.email}`);
    } else {
      // Insert new user
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const result: { id: string }[] = await queryRunner.query(
        `INSERT INTO users (
          id, email, password_hash, first_name, last_name, type, status, 
          sign_in_count, is_deleted, created_at, updated_at
        ) 
        VALUES (
          uuid_generate_v4(), $1, $2, $3, $4, $5, $6, 0, false, 
          CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
        RETURNING id`,
        [
          ADMIN_USER.email,
          hashedPassword,
          ADMIN_USER.firstName,
          ADMIN_USER.lastName,
          ADMIN_USER.type,
          ADMIN_USER.status,
        ],
      );
      userId = result[0].id;
      isNewUser = true;
      console.log(`  ➕ Inserted new user: ${ADMIN_USER.email}`);
    }

    // Get the admin role ID
    console.log("🔍 Finding admin role...");
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const adminRole: { id: string }[] = await queryRunner.query(
      "SELECT id FROM roles WHERE name = $1",
      ["Admin"],
    );

    if (adminRole.length === 0) {
      console.error("❌ Admin role not found!");
      console.error("   Please run the following commands first:");
      console.error("   1. npm run seed:roles");
      console.error("   2. npm run seed:permissions");
      await queryRunner.release();
      await dataSource.destroy();
      process.exit(1);
    }

    const roleId = adminRole[0].id;

    // Check if user_role already exists
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const existingUserRole: { id: string }[] = await queryRunner.query(
      "SELECT id FROM user_roles WHERE user_id = $1 AND role_id = $2",
      [userId, roleId],
    );

    if (existingUserRole.length > 0) {
      console.log(`  🔄 User already has admin role assigned`);
    } else {
      // Assign admin role to user
      await queryRunner.query(
        `INSERT INTO user_roles (
          id, user_id, role_id, created_at, updated_at
        ) 
        VALUES (
          uuid_generate_v4(), $1, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )`,
        [userId, roleId],
      );
      console.log(`  ✅ Assigned admin role to user`);
    }

    console.log("\n📊 SEED SCRIPT RESULTS:");
    console.log("=====================================================");
    console.log(
      `${isNewUser ? "✅ New admin user created" : "🔄 Existing admin user updated"}`,
    );
    console.log(`📧 Email: ${ADMIN_USER.email}`);
    console.log(`🔑 Password: ${ADMIN_USER.password}`);
    console.log(`👤 Name: ${ADMIN_USER.firstName} ${ADMIN_USER.lastName}`);
    console.log(`🎭 Role: admin`);
    console.log("=====================================================");

    console.log("\n💡 NEXT STEPS:");
    console.log("=====================================================");
    console.log(
      "1. Run 'npm run seed:permissions' to assign permissions to admin role",
    );
    console.log("2. You can now login with the credentials above");
    console.log("3. Remember to change the default password after first login");
    console.log("4. Keep these credentials secure!");
    console.log("=====================================================");

    await queryRunner.release();
    console.log("🎉 Admin user seed script completed successfully!");
  } catch (error) {
    console.error("❌ Error during admin user seeding:", error);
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
  (async () => {
    try {
      await seedAdminUser();
      console.log("✅ Script execution completed");
      process.exit(0);
    } catch (error) {
      console.error("❌ Script execution failed:", error);
      process.exit(1);
    }
  })();
}

export { seedAdminUser, ADMIN_USER };
