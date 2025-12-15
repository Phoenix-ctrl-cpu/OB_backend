// Register tsconfig paths to resolve TypeScript path aliases
import "tsconfig-paths/register";
import { DataSource, QueryRunner } from "typeorm";
import { getDatabaseConfig } from "../../../resources/database.config";
import * as dotenv from "dotenv";
dotenv.config();

/**
 * Permissions and Roles Seed Script
 */

// Define the permissions to be inserted
const PERMISSIONS = [
  // User permissions
  { name: "user:create", description: "Create new users" },
  { name: "user:read", description: "View user details" },
  { name: "user:list", description: "List all users" },
  { name: "user:update", description: "Update user information" },
  { name: "user:delete", description: "Delete users" },
  {
    name: "user:admin-reset-password",
    description: "Reset user passwords as admin",
  },
  { name: "user:status-update", description: "Update user status" },

  // Subject permissions
  { name: "subject:create", description: "Create new subjects" },
  { name: "subject:read", description: "View subject details" },
  { name: "subject:list", description: "List all subjects" },
  { name: "subject:update", description: "Update subject information" },
  { name: "subject:delete", description: "Delete subjects" },
  { name: "subject:assign", description: "Assign subjects to tutors" },

  // Issue permissions
  { name: "issue:create", description: "Create new issues" },
  { name: "issue:read", description: "View issue details" },
  { name: "issue:list", description: "List all issues" },
  { name: "issue:update", description: "Update issue information" },
  { name: "issue:delete", description: "Delete issues" },
  { name: "issue:student-assign", description: "Assign issues to students" },
  { name: "issue:student-list", description: "List student issues" },

  // Category permissions
  { name: "category:create", description: "Create new categories" },
  { name: "category:read", description: "View category details" },
  { name: "category:list", description: "List all categories" },
  { name: "category:update", description: "Update category information" },
  { name: "category:delete", description: "Delete categories" },

  // Permission management permissions
  {
    name: "permission:manage",
    description: "Manage permissions and roles",
  },
  { name: "permission:assign", description: "Assign roles to users" },

  // User detail permissions (if needed in future)
  {
    name: "user-detail:read",
    description: "View user detail information",
  },
  {
    name: "user-detail:update",
    description: "Update user detail information",
  },

  // Student permissions
  { name: "student:create", description: "Create new students" },
  { name: "student:read", description: "View student details" },
  { name: "student:list", description: "List all students" },
  { name: "student:update", description: "Update student information" },
  { name: "student:delete", description: "Delete students" },

  // Parent permissions
  { name: "parent:create", description: "Create new parents" },
  { name: "parent:read", description: "View parent details" },
  { name: "parent:list", description: "List all parents" },
  { name: "parent:update", description: "Update parent information" },
  { name: "parent:delete", description: "Delete parents" },

  // Assignment permissions
  { name: "assignment:create", description: "Create new assignments" },
  { name: "assignment:read", description: "View assignment details" },
  { name: "assignment:list", description: "List all assignments" },
  { name: "assignment:update", description: "Update assignment information" },
  { name: "assignment:delete", description: "Delete assignments" },
  { name: "assignment:submit", description: "Submit assignments" },
  { name: "assignment:grade", description: "Grade assignments" },
  {
    name: "assignment:read-student-parent",
    description: "Read student and parent information for assignments",
  },

  // Session permissions
  { name: "session:create", description: "Create new sessions" },
  { name: "session:read", description: "View session details" },
  { name: "session:update", description: "Update session information" },
  { name: "session:delete", description: "Delete sessions" },
  { name: "sessionVersion:read", description: "View session version history" },

  // Email permissions
  { name: "email:list", description: "List all emails" },
  { name: "email:read", description: "View email details" },
  { name: "email:update", description: "Update email information" },
  { name: "email:delete", description: "Delete emails" },

  // Export permissions
  { name: "export:sessions", description: "Export sessions" },
  { name: "export:clients", description: "Export clients" },

  // Global search permissions
  { name: "global-search:list", description: "List all global search results" },
];

// Define the roles to be inserted
const ROLES = [
  {
    name: "Admin",
    description: "Administrator with full system access",
  },
  {
    name: "Reader",
    description: "Reader user with elevated privileges",
  },
  {
    name: "Connect",
    description: "Connect user for managing connections and communications",
  },
  {
    name: "Tutor",
    description: "Tutor with basic access to teaching resources",
  },
  {
    name: "Billing",
    description: "Billing user for managing financial and billing operations",
  },
];

// Define role-permission mappings
const ROLE_PERMISSIONS = {
  Admin: [
    // Admin has all permissions
    "user:create",
    "user:read",
    "user:list",
    "user:update",
    "user:delete",
    "user:admin-reset-password",
    "user:status-update",
    "subject:create",
    "subject:read",
    "subject:list",
    "subject:update",
    "subject:delete",
    "subject:assign",
    "issue:create",
    "issue:read",
    "issue:list",
    "issue:update",
    "issue:delete",
    "issue:student-assign",
    "issue:student-list",
    "category:create",
    "category:read",
    "category:list",
    "category:update",
    "category:delete",
    "permission:manage",
    "permission:assign",
    "user-detail:read",
    "user-detail:update",
    "parent:create",
    "parent:read",
    "parent:list",
    "parent:update",
    "parent:delete",
    "student:create",
    "student:read",
    "student:list",
    "student:update",
    "student:delete",
    "assignment:create",
    "assignment:read",
    "assignment:list",
    "assignment:update",
    "assignment:delete",
    "assignment:submit",
    "assignment:grade",
    "assignment:read-student-parent",
    "session:read",
    "session:update",
    "session:delete",
    "sessionVersion:read",
    "email:list",
    "email:read",
    "email:update",
    "email:delete",
    "export:sessions",
    "export:clients",
    "global-search:list",
  ],
  Reader: [
    // Master has most permissions except permission management
    "parent:read",
    "parent:list",
    "student:read",
    "student:list",
    "session:read",
  ],
  Connect: [
    // User permissions
    "user:create",
    "user:read",
    "user:list",
    "user:update",
    // Connect user has user and subject read/list permissions
    "subject:read",
    "subject:list",
    "issue:read",
    "issue:list",
    "issue:create",
    "issue:update",
    "issue:delete",
    "category:read",
    "category:list",
    "user-detail:read",
    // Parent permissions
    "parent:create",
    "parent:read",
    "parent:list",
    "parent:update",
    "parent:delete",
    // Student permissions
    "student:create",
    "student:read",
    "student:list",
    "student:update",
    "student:delete",
    // Assignment permissions
    "assignment:create",
    "assignment:read",
    "assignment:list",
    "assignment:update",
    "assignment:delete",
    "assignment:submit",
    "assignment:grade",
    "assignment:read-student-parent",

    "subject:create",
    "subject:read",
    "subject:list",
    "subject:update",
    "subject:delete",
    "subject:assign",
    "issue:create",
    "issue:read",
    "issue:list",
    "issue:update",
    "issue:delete",
    "issue:student-assign",
    "issue:student-list",

    "sessionVersion:read",

    "session:read",
    "session:update",
    "session:delete",

    "email:list",
    "email:read",
    "global-search:list",
    "export:sessions",
    "export:clients",
  ],
  Tutor: [
    // Tutor has limited permissions - mostly read access
    "subject:read",
    "subject:list",
    "issue:read",
    "issue:list",
    "category:read",
    "category:list",
    "user-detail:read",

    // Assignment
    "assignment:read",
    "assignment:read-student-parent",

    // Session CRUD permissions
    "session:create",
    "session:read",
    "session:update",
    "session:delete",
    "global-search:list",
  ],
  Billing: [
    // Admin has all permissions
    "user:read",
    "user:list",
    "subject:read",
    "subject:list",
    "issue:read",
    "issue:list",
    "issue:student-list",
    "category:read",
    "category:list",
    "user-detail:read",
    "parent:read",
    "parent:list",
    "student:read",
    "student:list",
    "assignment:read",
    "assignment:list",
    "assignment:read-student-parent",
    "session:read",
    "sessionVersion:read",
    "email:list",
    "email:read",
    "global-search:list",
    "export:sessions",
    "export:clients",
  ],
};

/**
 * Finds duplicate permissions within a role's permission list
 */
function findDuplicatesInRole(permissionNames: string[]): string[] {
  const permissionSet = new Set<string>();
  const duplicates: string[] = [];

  for (const permissionName of permissionNames) {
    if (permissionSet.has(permissionName)) {
      if (!duplicates.includes(permissionName)) {
        duplicates.push(permissionName);
      }
    } else {
      permissionSet.add(permissionName);
    }
  }

  return duplicates;
}

/**
 * Validates a single role's permissions
 */
function validateRole(
  roleName: string,
  permissionNames: string[],
  definedPermissions: Set<string>,
): {
  undefinedErrors: string[];
  duplicateErrors: string[];
  totalValidated: number;
} {
  const undefinedErrors: string[] = [];
  const duplicateErrors: string[] = [];

  // Check for undefined permissions
  for (const permissionName of permissionNames) {
    if (!definedPermissions.has(permissionName)) {
      undefinedErrors.push(
        `Role "${roleName}" references undefined permission: "${permissionName}"`,
      );
    }
  }

  // Check for duplicates
  const duplicatesInRole = findDuplicatesInRole(permissionNames);
  for (const perm of duplicatesInRole) {
    duplicateErrors.push(
      `Role "${roleName}" has duplicate permission: "${perm}"`,
    );
  }

  return {
    undefinedErrors,
    duplicateErrors,
    totalValidated: permissionNames.length,
  };
}

/**
 * Reports validation errors to the console
 */
function reportValidationErrors(
  undefinedErrors: string[],
  duplicateErrors: string[],
): void {
  console.error("\n❌ VALIDATION FAILED - Configuration errors detected:");
  console.error("=====================================================");

  if (undefinedErrors.length > 0) {
    console.error("\n📋 Undefined Permissions:");
    for (const error of undefinedErrors) {
      console.error(`  • ${error}`);
    }
  }

  if (duplicateErrors.length > 0) {
    console.error("\n📋 Duplicate Permissions:");
    for (const error of duplicateErrors) {
      console.error(`  • ${error}`);
    }
  }

  console.error("=====================================================\n");
}

/**
 * Creates an error message from validation errors
 */
function createErrorMessage(
  undefinedErrors: string[],
  duplicateErrors: string[],
): string {
  const errorParts: string[] = [];
  if (undefinedErrors.length > 0) {
    errorParts.push(`${undefinedErrors.length} undefined permission(s) found`);
  }
  if (duplicateErrors.length > 0) {
    errorParts.push(`${duplicateErrors.length} duplicate permission(s) found`);
  }

  return (
    `Validation failed: ${errorParts.join(" and ")}. ` +
    `Please fix the ROLE_PERMISSIONS configuration.`
  );
}

/**
 * Validates that all permissions referenced in ROLE_PERMISSIONS are defined in PERMISSIONS
 * and that there are no duplicate permissions within a role
 * @throws Error if any permission is not defined or if duplicates are found
 */
function validateRolePermissions(): void {
  console.log("\n🔍 Validating role-permission mappings...");

  const definedPermissions = new Set(PERMISSIONS.map((p) => p.name));
  const undefinedErrors: string[] = [];
  const duplicateErrors: string[] = [];
  let totalValidated = 0;
  let totalDuplicates = 0;

  // Check each role's permissions
  for (const [roleName, permissionNames] of Object.entries(ROLE_PERMISSIONS)) {
    const result = validateRole(roleName, permissionNames, definedPermissions);
    undefinedErrors.push(...result.undefinedErrors);
    duplicateErrors.push(...result.duplicateErrors);
    totalValidated += result.totalValidated;
    totalDuplicates += result.duplicateErrors.length;
  }

  // Report errors if any found
  const hasErrors = undefinedErrors.length > 0 || duplicateErrors.length > 0;
  if (hasErrors) {
    reportValidationErrors(undefinedErrors, duplicateErrors);
    throw new Error(createErrorMessage(undefinedErrors, duplicateErrors));
  }

  const uniquePermissions = totalValidated - totalDuplicates;
  console.log(
    `✅ Validation passed: All ${totalValidated} permission references are valid (${uniquePermissions} unique)`,
  );
}

/**
 * Generic helper to insert/update records with conflict handling
 */
async function upsertRecord(
  queryRunner: QueryRunner,
  tableName: string,
  conflictColumn: string,
  name: string,
  itemType: "permission" | "role",
): Promise<{ id: string; was_inserted: boolean } | null> {
  try {
    const result: { id: string; was_inserted: boolean }[] =
      (await queryRunner.query(
        `INSERT INTO ${tableName} (id, name, created_at, updated_at, is_deleted) 
         VALUES (uuid_generate_v4(), $1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, false)
         ON CONFLICT (${conflictColumn}) 
         DO UPDATE SET 
           updated_at = CURRENT_TIMESTAMP,
           is_deleted = false
         RETURNING id, (xmax = 0) AS was_inserted`,
        [name],
      )) as { id: string; was_inserted: boolean }[];

    return result[0];
  } catch (error) {
    console.error(`  ❌ Error processing ${itemType} ${name}:`, error);
    return null;
  }
}

/**
 * Seeds permissions into the database
 * @returns Map of permission name to permission ID, and insertion/update counts
 */
async function seedPermissions(queryRunner: QueryRunner): Promise<{
  permissionMap: Map<string, string>;
  inserted: number;
  updated: number;
}> {
  console.log("\n📝 Seeding permissions...");
  const permissionMap = new Map<string, string>();
  let inserted = 0;
  let updated = 0;

  for (const permission of PERMISSIONS) {
    const result = await upsertRecord(
      queryRunner,
      "permissions",
      "name",
      permission.name,
      "permission",
    );

    if (result) {
      permissionMap.set(permission.name, result.id);

      if (result.was_inserted) {
        inserted++;
        console.log(`  ➕ Inserted permission: ${permission.name}`);
      } else {
        updated++;
        console.log(`  🔄 Updated permission: ${permission.name}`);
      }
    }
  }

  return { permissionMap, inserted, updated };
}

/**
 * Seeds roles into the database
 * @returns Map of role name to role ID, and insertion/update counts
 */
async function seedRoles(queryRunner: QueryRunner): Promise<{
  roleMap: Map<string, string>;
  inserted: number;
  updated: number;
}> {
  console.log("\n📝 Seeding roles...");
  const roleMap = new Map<string, string>();
  let inserted = 0;
  let updated = 0;

  for (const role of ROLES) {
    const result = await upsertRecord(
      queryRunner,
      "roles",
      "name",
      role.name,
      "role",
    );

    if (result) {
      roleMap.set(role.name, result.id);

      if (result.was_inserted) {
        inserted++;
        console.log(`  ➕ Inserted role: ${role.name}`);
      } else {
        updated++;
        console.log(`  🔄 Updated role: ${role.name}`);
      }
    }
  }

  return { roleMap, inserted, updated };
}

/**
 * Assigns a single permission to a role.
 * @returns `true` if the assignment was newly created, `false` if it already existed and was updated.
 */
async function assignPermissionToRole(
  queryRunner: QueryRunner,
  roleId: string,
  permissionId: string,
  roleName: string,
  permissionName: string,
): Promise<boolean> {
  const result: { was_inserted: boolean }[] = (await queryRunner.query(
    `INSERT INTO role_permissions (id, role_id, permission_id, created_at, updated_at) 
     VALUES (uuid_generate_v4(), $1, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
     ON CONFLICT (role_id, permission_id) 
     DO UPDATE SET 
       updated_at = CURRENT_TIMESTAMP
     RETURNING (xmax = 0) AS was_inserted`,
    [roleId, permissionId],
  )) as { was_inserted: boolean }[];

  const wasNewlyCreated = result[0].was_inserted;
  if (wasNewlyCreated) {
    console.log(`    ✅ Assigned: ${permissionName}`);
  }

  return wasNewlyCreated;
}

/**
 * Builds a set of permission IDs from permission names using the permission map
 */
function buildSeedPermissionIdsSet(
  seedPermissionNames: string[],
  permissionMap: Map<string, string>,
): Set<string> {
  const seedPermissionIds = new Set<string>();
  for (const permissionName of seedPermissionNames) {
    const permissionId = permissionMap.get(permissionName);
    if (permissionId) {
      seedPermissionIds.add(permissionId);
    }
  }
  return seedPermissionIds;
}

/**
 * Finds role-permission relationships that should be removed
 */
function findRelationshipsToRemove(
  currentRelationships: {
    id: string;
    permission_id: string;
    permission_name: string;
  }[],
  seedPermissionIds: Set<string>,
  roleName?: string,
): string[] {
  const toRemove: string[] = [];
  for (const relationship of currentRelationships) {
    if (!seedPermissionIds.has(relationship.permission_id)) {
      toRemove.push(relationship.id);
      if (roleName) {
        console.log(
          `  🗑️  Removing ${relationship.permission_name} from ${roleName}`,
        );
      } else {
        console.log(
          `  🗑️  Removing relationship for deleted permission: ${relationship.permission_name}`,
        );
      }
    }
  }
  return toRemove;
}

/**
 * Helper function to delete role-permission relationships by IDs
 */
async function deleteRolePermissionRelationships(
  queryRunner: QueryRunner,
  relationshipIds: string[],
): Promise<void> {
  if (relationshipIds.length > 0) {
    await queryRunner.query(
      `DELETE FROM role_permissions WHERE id = ANY($1::uuid[])`,
      [relationshipIds],
    );
  }
}

/**
 * Processes cleanup for a single role
 */
async function cleanupRolePermissionsForSingleRole(
  queryRunner: QueryRunner,
  roleId: string,
  roleName: string,
  seedPermissionNames: string[],
  permissionMap: Map<string, string>,
): Promise<number> {
  // Get all current role-permission relationships for this role from DB
  const currentRelationships: {
    id: string;
    permission_id: string;
    permission_name: string;
  }[] = (await queryRunner.query(
    `SELECT rp.id, rp.permission_id, p.name as permission_name
     FROM role_permissions rp
     JOIN permissions p ON rp.permission_id = p.id
     WHERE rp.role_id = $1 AND p.is_deleted = false`,
    [roleId],
  )) as {
    id: string;
    permission_id: string;
    permission_name: string;
  }[];

  // Create set of permission IDs that should be assigned to this role
  const seedPermissionIds = buildSeedPermissionIdsSet(
    seedPermissionNames,
    permissionMap,
  );

  // Find relationships that exist in DB but not in seed file
  const toRemove = findRelationshipsToRemove(
    currentRelationships,
    seedPermissionIds,
    roleName,
  );

  // Remove the relationships
  if (toRemove.length > 0) {
    await queryRunner.query(
      `DELETE FROM role_permissions WHERE id = ANY($1::uuid[])`,
      [toRemove],
    );
    return toRemove.length;
  }

  return 0;
}

/**
 * Removes role-permission relationships that are no longer in the seed file
 * @returns Number of relationships removed
 */
async function cleanupRemovedRolePermissionsForRoles(
  queryRunner: QueryRunner,
  roleMap: Map<string, string>,
  permissionMap: Map<string, string>,
): Promise<number> {
  console.log("\n🧹 Cleaning up removed role-permission relationships...");
  let removedCount = 0;

  for (const [roleName, seedPermissionNames] of Object.entries(
    ROLE_PERMISSIONS,
  )) {
    const roleId = roleMap.get(roleName);
    if (!roleId) {
      continue;
    }

    const count = await cleanupRolePermissionsForSingleRole(
      queryRunner,
      roleId,
      roleName,
      seedPermissionNames,
      permissionMap,
    );
    removedCount += count;
  }

  if (removedCount === 0) {
    console.log("  ✅ No role-permission relationships to clean up");
  } else {
    console.log(`  ✅ Removed ${removedCount} role-permission relationship(s)`);
  }

  return removedCount;
}

/**
 * Seeds role-permission relationships
 * @returns Assignment and skip counts
 */
async function seedRolePermissions(
  queryRunner: QueryRunner,
  roleMap: Map<string, string>,
  permissionMap: Map<string, string>,
): Promise<{
  assigned: number;
  skipped: number;
}> {
  console.log("\n📝 Assigning permissions to roles...");
  let assigned = 0;
  let skipped = 0;

  for (const [roleName, permissionNames] of Object.entries(ROLE_PERMISSIONS)) {
    const roleId = roleMap.get(roleName);
    if (!roleId) {
      console.log(`  ⚠️  Role not found: ${roleName}`);
      continue;
    }

    console.log(`\n  Processing role: ${roleName}`);

    for (const permissionName of permissionNames) {
      const permissionId = permissionMap.get(permissionName);
      if (!permissionId) {
        console.log(
          `    ⚠️  Permission not found: ${permissionName} for role ${roleName}`,
        );
        continue;
      }

      try {
        const wasNewlyCreated = await assignPermissionToRole(
          queryRunner,
          roleId,
          permissionId,
          roleName,
          permissionName,
        );

        if (wasNewlyCreated) {
          assigned++;
        } else {
          skipped++;
        }
      } catch (error) {
        console.error(
          `    ❌ Error assigning ${permissionName} to ${roleName}:`,
          error,
        );
      }
    }
  }

  return { assigned, skipped };
}

/**
 * Cleans up permissions that are not in the seed file
 * Marks them as deleted in the database
 * @returns Number of permissions marked as deleted
 */
async function cleanupRemovedPermissions(
  queryRunner: QueryRunner,
): Promise<number> {
  console.log("\n🧹 Cleaning up removed permissions...");
  const seedPermissionNames = new Set(PERMISSIONS.map((p) => p.name));
  let deletedCount = 0;

  try {
    // Get all non-deleted permissions from the database
    const dbPermissions: { id: string; name: string }[] =
      (await queryRunner.query(
        `SELECT id, name FROM permissions WHERE is_deleted = false`,
      )) as { id: string; name: string }[];

    // Collect IDs of permissions that need to be deleted (exist in DB but not in seed file)
    const permissionsToDelete = dbPermissions
      .filter((dbPermission) => !seedPermissionNames.has(dbPermission.name))
      .map((dbPermission) => dbPermission.id);

    if (permissionsToDelete.length > 0) {
      // Perform bulk update in a single query
      await queryRunner.query(
        `UPDATE permissions 
         SET is_deleted = true, updated_at = CURRENT_TIMESTAMP 
         WHERE id = ANY($1::uuid[])`,
        [permissionsToDelete],
      );

      deletedCount = permissionsToDelete.length;

      // Get names of deleted permissions for logging
      const deletedNames = dbPermissions
        .filter((dbPermission) => permissionsToDelete.includes(dbPermission.id))
        .map((dbPermission) => dbPermission.name);

      console.log(`  🗑️  Marked as deleted: ${deletedNames.join(", ")}`);
    }

    if (deletedCount === 0) {
      console.log("  ✅ No permissions to clean up");
    } else {
      console.log(`  ✅ Cleaned up ${deletedCount} permission(s)`);
    }
  } catch (error) {
    console.error("  ❌ Error during permission cleanup:", error);
    throw error;
  }

  return deletedCount;
}

/**
 * Cleans up role-permission relationships for permissions that are being deleted
 * Removes role-permission mappings for permissions not in the seed file
 * @returns Number of role-permission relationships removed
 */
async function cleanupRemovedRolePermissions(
  queryRunner: QueryRunner,
  permissionMap: Map<string, string>,
): Promise<number> {
  console.log(
    "\n🧹 Cleaning up role-permission relationships for removed permissions...",
  );
  const seedPermissionIds = new Set(Array.from(permissionMap.values()));
  let removedCount = 0;

  try {
    // Get all role-permission relationships
    const allRolePermissions: {
      id: string;
      permission_id: string;
      permission_name: string;
    }[] = (await queryRunner.query(
      `SELECT rp.id, rp.permission_id, p.name as permission_name
       FROM role_permissions rp
       JOIN permissions p ON rp.permission_id = p.id`,
    )) as {
      id: string;
      permission_id: string;
      permission_name: string;
    }[];

    // Find relationships for permissions not in seed
    const toRemove = findRelationshipsToRemove(
      allRolePermissions,
      seedPermissionIds,
    );

    // Remove the role-permission relationships
    await deleteRolePermissionRelationships(queryRunner, toRemove);
    removedCount = toRemove.length;

    if (removedCount === 0) {
      console.log("  ✅ No role-permission relationships to clean up");
    } else {
      console.log(
        `  ✅ Removed ${removedCount} role-permission relationship(s)`,
      );
    }
  } catch (error) {
    console.error("  ❌ Error during role-permission cleanup:", error);
    throw error;
  }

  return removedCount;
}

/**
 * Interface for seed results
 */
interface SeedResults {
  permissionsInserted: number;
  permissionsUpdated: number;
  permissionsDeleted: number;
  rolesInserted: number;
  rolesUpdated: number;
  rolePermissionsAssigned: number;
  rolePermissionsSkipped: number;
  rolePermissionsRemovedFromRoles: number;
  rolePermissionsRemovedForDeletedPermissions: number;
}

/**
 * Displays summary of seed results
 */
function displaySeedResults(results: SeedResults): void {
  console.log("\n📊 SEED SCRIPT RESULTS:");
  console.log("=====================================================");
  console.log(`✅ Permissions inserted: ${results.permissionsInserted}`);
  console.log(`🔄 Permissions updated: ${results.permissionsUpdated}`);
  console.log(`🗑️  Permissions deleted: ${results.permissionsDeleted}`);
  console.log(`✅ Roles inserted: ${results.rolesInserted}`);
  console.log(`🔄 Roles updated: ${results.rolesUpdated}`);
  console.log(`
    ✅ Role-permissions assigned: ${results.rolePermissionsAssigned}`);
  console.log(`
    ⏭️  Role-permissions skipped: ${results.rolePermissionsSkipped}`);
  console.log(
    `🗑️  Role-permissions removed (from roles): ${results.rolePermissionsRemovedFromRoles}`,
  );
  console.log(
    `🗑️  Role-permissions removed (deleted permissions): ${results.rolePermissionsRemovedForDeletedPermissions}`,
  );
  console.log("=====================================================");
}

/**
 * Displays all roles and their assigned permissions
 */
async function displayRolesWithPermissions(
  queryRunner: QueryRunner,
  roleMap: Map<string, string>,
): Promise<void> {
  console.log("\n📋 ROLES AND THEIR PERMISSIONS:");
  console.log("=====================================================");

  for (const roleName of Object.keys(ROLE_PERMISSIONS)) {
    const roleId = roleMap.get(roleName);
    if (!roleId) continue;

    const permissions: { name: string }[] = (await queryRunner.query(
      `SELECT p.name 
       FROM permissions p
       JOIN role_permissions rp ON p.id = rp.permission_id
       WHERE rp.role_id = $1
       ORDER BY p.name`,
      [roleId],
    )) as { name: string }[];

    console.log(`\n${roleName.toUpperCase()}:`);
    for (const p of permissions) {
      console.log(`  - ${p?.name}`);
    }
  }
}

async function seedPermissionsAndRoles() {
  console.log("🚀 Starting permissions and roles seed script...");

  validateRolePermissions();

  const dataSource = new DataSource(getDatabaseConfig());

  try {
    await dataSource.initialize();
    console.log("✅ Database connection established");

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();

    const {
      permissionMap,
      inserted: permissionsInserted,
      updated: permissionsUpdated,
    } = await seedPermissions(queryRunner);

    const {
      roleMap,
      inserted: rolesInserted,
      updated: rolesUpdated,
    } = await seedRoles(queryRunner);

    const {
      assigned: rolePermissionsAssigned,
      skipped: rolePermissionsSkipped,
    } = await seedRolePermissions(queryRunner, roleMap, permissionMap);

    // Clean up role-permission relationships that are no longer in ROLE_PERMISSIONS
    const rolePermissionsRemovedFromRoles =
      await cleanupRemovedRolePermissionsForRoles(
        queryRunner,
        roleMap,
        permissionMap,
      );

    // Clean up permissions that are not in the seed file
    const permissionsDeleted = await cleanupRemovedPermissions(queryRunner);

    // Clean up role-permission relationships for removed permissions
    const rolePermissionsRemovedForDeletedPermissions =
      await cleanupRemovedRolePermissions(queryRunner, permissionMap);

    displaySeedResults({
      permissionsInserted,
      permissionsUpdated,
      permissionsDeleted,
      rolesInserted,
      rolesUpdated,
      rolePermissionsAssigned,
      rolePermissionsSkipped,
      rolePermissionsRemovedFromRoles,
      rolePermissionsRemovedForDeletedPermissions,
    });

    await displayRolesWithPermissions(queryRunner, roleMap);

    await queryRunner.release();
    console.log(
      "\n🎉 Permissions and roles seed script completed successfully!",
    );
  } catch (error) {
    console.error("❌ Error during seeding:", error);
    throw error;
  } finally {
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
      await seedPermissionsAndRoles();
      console.log("✅ Script execution completed");
      process.exit(0);
    } catch (error) {
      console.error("❌ Script execution failed:", error);
      process.exit(1);
    }
  })();
}

export {
  seedPermissionsAndRoles,
  validateRolePermissions,
  PERMISSIONS,
  ROLES,
  ROLE_PERMISSIONS,
};
