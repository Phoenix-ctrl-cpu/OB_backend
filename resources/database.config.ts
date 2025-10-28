import { SnakeNamingStrategy } from "typeorm-naming-strategies";
import { User } from "../src/modules/users/entities/user.entity";
import { Permission } from "../src/modules/permissions/entities/permission.entity";
import { Role } from "../src/modules/permissions/entities/role.entity";
import { UserRole } from "../src/modules/permissions/entities/user-role.entity";
import { RolePermission } from "../src/modules/permissions/entities/role-permission.entity";
import { UserDetails } from "../src/modules/user-details/entities/user-details.entity";
import { Subject } from "../src/modules/subjects/entities/subject.entity";
import { TutorSubject } from "../src/modules/subjects/entities/tutor-subject.entity";
import { Category } from "../src/modules/categories/entities/category.entity";
import { Issue } from "../src/modules/issues/entities/issue.entity";

/**
 * Shared Database Configuration
 * This file contains the common database configuration used by both:
 * - TypeORM CLI (data-source.ts)
 * - NestJS Application (db.config.ts)
 */

export const getDatabaseConfig = () => ({
  type: "postgres" as const,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  schema: process.env.DB_SCHEMA,
  logging: process.env.DB_LOGGING === "true",
  ssl: {
    rejectUnauthorized: false, // important for AWS RDS without CA certificate
  },
  logger: "debug" as const,
  entities: [
    User,
    Permission,
    Role,
    RolePermission,
    UserRole,
    UserDetails,
    Subject,
    TutorSubject,
    Category,
    Issue,
  ],
  namingStrategy: new SnakeNamingStrategy(),
  // Connection pooling configuration for PostgreSQL
  extra: {
    // Maximum number of connections in the pool
    max: parseInt(process.env.DB_POOL_MAX) || 5,
    // Minimum number of connections in the pool
    min: parseInt(process.env.DB_POOL_MIN) || 2,
    // Maximum time (in milliseconds) that a connection can be idle before being closed
    idleTimeoutMillis: parseInt(process.env.DB_POOL_IDLE_TIMEOUT) || 30000,
    // Maximum time (in milliseconds) to wait for a connection from the pool
    connectionTimeoutMillis:
      parseInt(process.env.DB_POOL_CONNECTION_TIMEOUT) || 2000,
    // Maximum time (in milliseconds) to wait for a query to complete
    query_timeout: parseInt(process.env.DB_POOL_QUERY_TIMEOUT) || 10000,
    // Statement timeout in milliseconds
    statement_timeout: parseInt(process.env.DB_POOL_STATEMENT_TIMEOUT) || 30000,
  },
});

/**
 * Get entities array (useful for both CLI and application)
 */
export const getEntities = () => [
  User,
  Permission,
  Role,
  RolePermission,
  UserRole,
  UserDetails,
  Subject,
  TutorSubject,
  Category,
  Issue,
];
