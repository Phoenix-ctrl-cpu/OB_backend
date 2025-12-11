import { SnakeNamingStrategy } from "typeorm-naming-strategies";
import { User } from "@userEntities/user.entity";
import { Permission } from "@permissionEntities/permission.entity";
import { Role } from "@permissionEntities/role.entity";
import { UserRole } from "@permissionEntities/user-role.entity";
import { RolePermission } from "@permissionEntities/role-permission.entity";
import { UserDetails } from "@userDetailsEntities/user-details.entity";
import { Subject } from "@subjectEntities/subject.entity";
import { TutorSubject } from "@subjectEntities/tutor-subject.entity";
import { Category } from "@categoryEntities/category.entity";
import { Issue } from "@issueEntities/issue.entity";
import { AssignmentStudent } from "@assignmentEntities/assignment-student.entity";
import { AssignmentSubject } from "@assignmentEntities/assignment-subject.entity";
import { Assignment } from "@assignmentEntities/assignment.entity";
import { Email } from "@emailEntities/email.entity";
import { StudentsIssues } from "@issueEntities/students-issues.entity";
import { AssignmentSession } from "@assignmentEntities/assignment-session.entity";
import { StudentSubject } from "@subjectEntities/student-subject.entity";
import { Parent } from "@userEntities/parent.entity";
import { Student } from "@userEntities/student.entity";
import { StudentParent } from "@userEntities/student-parent.entity";
import { Version } from "@common/entities/version.entity";

/**
 * Shared Database Configuration
 * This file contains the common database configuration used by both:
 * - TypeORM CLI (data-source.ts)
 * - NestJS Application (db.config.ts)
 */

export const getDatabaseConfig = () => ({
  type: "postgres" as const,
  host: process.env.DB_HOST,
  port: Number.parseInt(process.env.DB_PORT),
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
    AssignmentSession,
    Version,
    Permission,
    Role,
    RolePermission,
    UserRole,
    UserDetails,
    Subject,
    TutorSubject,
    Category,
    Issue,
    AssignmentStudent,
    AssignmentSubject,
    Assignment,
    Email,
    StudentsIssues,
    StudentParent,
    Student,
    Parent,
    StudentSubject,
  ],
  namingStrategy: new SnakeNamingStrategy(),
  // Connection pooling configuration for PostgreSQL
  extra: {
    // Maximum number of connections in the pool
    max: Number.parseInt(process.env.DB_POOL_MAX) || 5,
    // Minimum number of connections in the pool
    min: Number.parseInt(process.env.DB_POOL_MIN) || 2,
    // Maximum time (in milliseconds) that a connection can be idle before being closed
    idleTimeoutMillis:
      Number.parseInt(process.env.DB_POOL_IDLE_TIMEOUT) || 30000,
    // Maximum time (in milliseconds) to wait for a connection from the pool
    connectionTimeoutMillis:
      Number.parseInt(process.env.DB_POOL_CONNECTION_TIMEOUT) || 2000,
    // Maximum time (in milliseconds) to wait for a query to complete
    query_timeout: Number.parseInt(process.env.DB_POOL_QUERY_TIMEOUT) || 10000,
    // Statement timeout in milliseconds
    statement_timeout:
      Number.parseInt(process.env.DB_POOL_STATEMENT_TIMEOUT) || 30000,
  },
});

/**
 * Get entities array (useful for both CLI and application)
 */
export const getEntities = () => [
  User,
  AssignmentSession,
  Permission,
  Role,
  RolePermission,
  UserRole,
  UserDetails,
  Subject,
  TutorSubject,
  Category,
  Issue,
  AssignmentStudent,
  AssignmentSubject,
  Assignment,
  Email,
  StudentsIssues,
  StudentParent,
  Student,
  Parent,
  StudentSubject,
  Version,
];
