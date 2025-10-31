import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RolePermission } from "@permissionEntities/role-permission.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";

/**
 * Repository for RolePermission entity operations
 * @class RolePermissionRepository
 */
@Injectable()
export class RolePermissionRepository {
  constructor(
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  /**
   * Create a new role permission
   * @param rolePermissionData - Role permission data to create
   * @returns Promise<RolePermission>
   */
  async create(
    rolePermissionData: Partial<RolePermission>,
  ): Promise<RolePermission> {
    try {
      const rolePermission =
        this.rolePermissionRepository.create(rolePermissionData);
      return await this.rolePermissionRepository.save(rolePermission);
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RolePermissionRepository",
        "create",
      );
    }
  }

  /**
   * Find role permission by role ID and permission ID
   * @param roleId - Role ID
   * @param permissionId - Permission ID
   * @returns Promise<RolePermission | null>
   */
  async findByRoleAndPermission(
    roleId: string,
    permissionId: string,
  ): Promise<RolePermission | null> {
    try {
      return await this.rolePermissionRepository.findOne({
        where: { roleId: roleId, permissionId: permissionId },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RolePermissionRepository",
        "findByRoleAndPermission",
      );
    }
  }

  /**
   * Find all role permissions by role ID
   * @param roleId - Role ID
   * @returns Promise<RolePermission[]>
   */
  async findByRoleId(roleId: string): Promise<RolePermission[]> {
    try {
      return await this.rolePermissionRepository.find({
        where: { roleId },
        relations: ["permission"],
        order: { createdAt: "ASC" },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RolePermissionRepository",
        "findByRoleId",
      );
    }
  }

  /**
   * Find all role permissions by permission ID
   * @param permissionId - Permission ID
   * @returns Promise<RolePermission[]>
   */
  async findByPermissionId(permissionId: string): Promise<RolePermission[]> {
    try {
      return await this.rolePermissionRepository.find({
        where: { permissionId },
        relations: ["role"],
        order: { createdAt: "ASC" },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RolePermissionRepository",
        "findByPermissionId",
      );
    }
  }

  /**
   * Assign permission to role
   * @param roleId - Role ID
   * @param permissionId - Permission ID
   * @returns Promise<RolePermission>
   */
  async assignPermissionToRole(
    roleId: string,
    permissionId: string,
  ): Promise<RolePermission> {
    try {
      // Check if already exists
      const existing = await this.findByRoleAndPermission(roleId, permissionId);
      if (existing) {
        return await this.rolePermissionRepository.save(existing);
      }

      // Create new
      return await this.create({
        roleId,
        permissionId,
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RolePermissionRepository",
        "assignPermissionToRole",
      );
    }
  }

  /**
   * Remove permission from role
   * @param roleId - Role ID
   * @param permissionId - Permission ID
   * @returns Promise<boolean>
   */
  async removePermissionFromRole(
    roleId: string,
    permissionId: string,
  ): Promise<boolean> {
    try {
      const rolePermission = await this.findByRoleAndPermission(
        roleId,
        permissionId,
      );
      if (!rolePermission) {
        return false;
      }

      const result = await this.rolePermissionRepository.delete(
        rolePermission.id,
      );
      return result.affected > 0;
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RolePermissionRepository",
        "removePermissionFromRole",
      );
    }
  }

  /**
   * Update role permission status
   * @param roleId - Role ID
   * @param permissionId - Permission ID
   * @param isActive - Active status
   * @returns Promise<RolePermission | null>
   */
  async updateStatus(
    roleId: string,
    permissionId: string,
  ): Promise<RolePermission | null> {
    try {
      const rolePermission = await this.findByRoleAndPermission(
        roleId,
        permissionId,
      );
      if (!rolePermission) {
        return null;
      }

      return await this.rolePermissionRepository.save(rolePermission);
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RolePermissionRepository",
        "updateStatus",
      );
    }
  }

  /**
   * Bulk assign permissions to role
   * @param roleId - Role ID
   * @param permissionIds - Array of permission IDs
   * @returns Promise<RolePermission[]>
   */
  async bulkAssignPermissionsToRole(
    roleId: string,
    permissionIds: string[],
  ): Promise<RolePermission[]> {
    try {
      const rolePermissions: RolePermission[] = [];

      for (const permissionId of permissionIds) {
        const rolePermission = await this.assignPermissionToRole(
          roleId,
          permissionId,
        );
        rolePermissions.push(rolePermission);
      }

      return rolePermissions;
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RolePermissionRepository",
        "bulkAssignPermissionsToRole",
      );
    }
  }

  /**
   * Bulk remove permissions from role
   * @param roleId - Role ID
   * @param permissionIds - Array of permission IDs
   * @returns Promise<boolean[]>
   */
  async bulkRemovePermissionsFromRole(
    roleId: string,
    permissionIds: string[],
  ): Promise<boolean[]> {
    try {
      const results: boolean[] = [];

      for (const permissionId of permissionIds) {
        const result = await this.removePermissionFromRole(
          roleId,
          permissionId,
        );
        results.push(result);
      }

      return results;
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RolePermissionRepository",
        "bulkRemovePermissionsFromRole",
      );
    }
  }
}
