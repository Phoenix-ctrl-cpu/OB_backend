// Register tsconfig paths to resolve TypeScript path aliases
import "tsconfig-paths/register";
import { DataSource } from "typeorm";
import { SnakeNamingStrategy } from "typeorm-naming-strategies";
import * as dotenv from "dotenv";
dotenv.config();

/**
 * TypeORM Data Source Configuration for Database First Approach
 * This file is used by TypeORM CLI for migrations and schema management
 *
 */
export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  schema: process.env.DB_SCHEMA,
  logging: process.env.DB_LOGGING === "true",
  synchronize: false, // Database First approach - no auto-sync
  migrations: [__dirname + "/migrations/*{.ts,.js}"],
  subscribers: [__dirname + "/subscribers/*{.ts,.js}"],
  entities: [__dirname + "/../modules/**/entities/*.entity{.ts,.js}"],
  namingStrategy: new SnakeNamingStrategy(),
  // Connection pooling configuration for PostgreSQL
  extra: {
    max: parseInt(process.env.DB_POOL_MAX),
    min: parseInt(process.env.DB_POOL_MIN),
    idleTimeoutMillis: parseInt(process.env.DB_POOL_IDLE_TIMEOUT),
    connectionTimeoutMillis: parseInt(process.env.DB_POOL_CONNECTION_TIMEOUT),
    query_timeout: parseInt(process.env.DB_POOL_QUERY_TIMEOUT),
    statement_timeout: parseInt(process.env.DB_POOL_STATEMENT_TIMEOUT),
  },
});
