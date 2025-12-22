// Register tsconfig paths to resolve TypeScript path aliases
import "tsconfig-paths/register";
import { DataSource } from "typeorm";
import * as dotenv from "dotenv";
import { getDatabaseConfig } from "../../resources/database.config";

dotenv.config();

/**
 * TypeORM Data Source Configuration for Database First Approach
 * This file is used by TypeORM CLI for migrations and schema management
 *
 * Imports shared database configuration from database.config.ts
 * and adds CLI-specific settings (migrations, subscribers)
 */
export const AppDataSource = new DataSource({
  ...getDatabaseConfig(),
  synchronize: false, // Database First approach - no auto-sync
  migrations: [__dirname + "/migrations/*{.ts,.js}"],
  subscribers: [__dirname + "/subscribers/*{.ts,.js}"],
  // Override entities with glob patterns for CLI (allows TypeORM to discover entities at runtime)
  entities: [__dirname + "/../modules/**/entities/*.entity{.ts,.js}"],
  // Allow migrations to override transaction mode (needed for CREATE INDEX CONCURRENTLY)
  migrationsTransactionMode: "each", // Changed from "all" to "each" to allow individual migrations to opt-out
});
