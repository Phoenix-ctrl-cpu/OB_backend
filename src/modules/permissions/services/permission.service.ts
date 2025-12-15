import { Injectable } from "@nestjs/common";
import { RoleRepository } from "@permissionRepositories/role.repository";
import { PermissionRepository } from "@permissionRepositories/permission.repository";
import { RolePermissionRepository } from "@permissionRepositories/role-permission.repository";
import { UserRoleRepository } from "@permissionRepositories/user-role.repository";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { CustomLogger } from "@logger/custom-logger";
import {
  CreateRoleDto,
  UpdateRoleDto,
  RoleResponseDto,
  CreatePermissionDto,
  PermissionResponseDto,
  AssignPermissionsToRoleDto,
  AssignRoleToUserDto,
  RolePermissionResponseDto,
  UserRoleResponseDto,
} from "../dto";
import { Role } from "@permissionEntities/role.entity";
import { Permission } from "@permissionEntities/permission.entity";
import { RolePermission } from "@permissionEntities/role-permission.entity";
import { UserRole } from "@permissionEntities/user-role.entity";
import { Not } from "typeorm";

/**
 * Service for managing permissions, roles, and user-role assignments
 * @class PermissionService
 */
@Injectable()
export class PermissionService {
  private readonly logger = CustomLogger.create(PermissionService.name);

  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly permissionRepository: PermissionRepository,
    private readonly rolePermissionRepository: RolePermissionRepository,
    private readonly userRoleRepository: UserRoleRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  // ==================== ROLE MANAGEMENT ====================

  /**
   * Create a new role
   * @param createRoleDto - Role creation data
   * @returns Promise<RoleResponseDto>
   */
  async createRole(createRoleDto: CreateRoleDto): Promise<RoleResponseDto> {
    this.logger.enter("createRole");
    this.logger.debug(`Creating role with name: ${createRoleDto.name}`);

    try {
      // Check if role name already exists
      const existingRole = await this.roleRepository.findByName(
        createRoleDto.name,
      );
      if (existingRole) {
        this.logger.debug(
          `Role with name '${createRoleDto.name}' already exists`,
        );
        throw new AppException(
          ErrorCodes.ROLE_ALREADY_EXISTS,
          new CustomExceptionSource(this.constructor.name, "createRole"),
        );
      }

      const role = await this.roleRepository.create(createRoleDto);
      this.logger.debug(`Role created successfully with ID: ${role.id}`);
      this.logger.exit("createRole");
      return this.mapRoleToResponseDto(role);
    } catch (error) {
      this.logger.error(`Error creating role`, error);
      if (error instanceof AppException) {
        throw error;
      }
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "createRole",
      );
    }
  }

  /**
   * Get all roles
   * @returns Promise<RoleResponseDto[]>
   */
  async getAllRoles(): Promise<RoleResponseDto[]> {
    this.logger.enter("getAllRoles");

    try {
      const roles = await this.roleRepository.findAll({
        order: { name: "ASC" },
        where: {
          name: Not("Billing"), // Exclude role 'Billing'
        },
      });
      this.logger.debug(`Retrieved ${roles.length} roles`);
      this.logger.exit("getAllRoles");
      return roles.map((role) => this.mapRoleToResponseDto(role));
    } catch (error) {
      this.logger.error(`Error retrieving all roles`, error);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "getAllRoles",
      );
    }
  }

  /**
   * Get role by ID
   * @param id - Role ID
   * @returns Promise<RoleResponseDto>
   */
  async getRoleById(id: string): Promise<RoleResponseDto> {
    this.logger.enter("getRoleById");
    this.logger.debug(`Retrieving role with ID: ${id}`);

    try {
      const role = await this.roleRepository.findById(id);
      if (!role) {
        this.logger.debug(`Role with ID '${id}' not found`);
        throw new AppException(
          ErrorCodes.ROLE_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "getRoleById"),
        );
      }
      this.logger.debug(`Role found: ${role.name}`);
      this.logger.exit("getRoleById");
      return this.mapRoleToResponseDto(role);
    } catch (error) {
      this.logger.error(`Error retrieving role by ID`, error);
      if (error instanceof AppException) {
        throw error;
      }
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "getRoleById",
      );
    }
  }

  /**
   * Update role
   * @param id - Role ID
   * @param updateRoleDto - Role update data
   * @returns Promise<RoleResponseDto>
   */
  async updateRole(
    id: string,
    updateRoleDto: UpdateRoleDto,
  ): Promise<RoleResponseDto> {
    this.logger.enter("updateRole");
    this.logger.debug(
      `Updating role with ID: ${id}, data: ${JSON.stringify(updateRoleDto)}`,
    );

    try {
      const existingRole = await this.roleRepository.findById(id);
      if (!existingRole) {
        this.logger.debug(`Role with ID '${id}' not found for update`);
        throw new AppException(
          ErrorCodes.ROLE_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "updateRole"),
        );
      }

      // Check if new name conflicts with existing role
      if (updateRoleDto.name && updateRoleDto.name !== existingRole.name) {
        const nameExists = await this.roleRepository.existsByName(
          updateRoleDto.name,
          id,
        );
        if (nameExists) {
          this.logger.debug(`Role name '${updateRoleDto.name}' already exists`);
          throw new AppException(
            ErrorCodes.ROLE_ALREADY_EXISTS,
            new CustomExceptionSource(this.constructor.name, "updateRole"),
          );
        }
      }

      const updatedRole = await this.roleRepository.update(id, updateRoleDto);
      this.logger.debug(`Role updated successfully: ${updatedRole.name}`);
      this.logger.exit("updateRole");
      return this.mapRoleToResponseDto(updatedRole);
    } catch (error) {
      this.logger.error(`Error updating role`, error);
      if (error instanceof AppException) {
        throw error;
      }
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "updateRole",
      );
    }
  }

  /**
   * Delete role
   * @param id - Role ID
   * @returns Promise<void>
   */
  async deleteRole(id: string): Promise<void> {
    this.logger.enter("deleteRole");
    this.logger.debug(`Deleting role with ID: ${id}`);

    try {
      const role = await this.roleRepository.findById(id);
      if (!role) {
        this.logger.debug(`Role with ID '${id}' not found for deletion`);
        throw new AppException(
          ErrorCodes.ROLE_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "deleteRole"),
        );
      }

      if (role.name === "Admin") {
        this.logger.debug(`Cannot delete system role: ${role.name}`);
        throw new AppException(
          ErrorCodes.CANNOT_DELETE_SYSTEM_ROLE,
          new CustomExceptionSource(this.constructor.name, "deleteRole"),
        );
      }

      const deleted = await this.roleRepository.delete(id);
      if (!deleted) {
        this.logger.error(`Failed to delete role with ID: ${id}`);
        throw new AppException(
          ErrorCodes.INTERNAL_SERVER_ERROR,
          new CustomExceptionSource(this.constructor.name, "deleteRole"),
        );
      }
      this.logger.debug(`Role deleted successfully: ${role.name}`);
      this.logger.exit("deleteRole");
    } catch (error) {
      this.logger.error(`Error deleting role`, error);
      if (error instanceof AppException) {
        throw error;
      }
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "deleteRole",
      );
    }
  }

  // ==================== PERMISSION MANAGEMENT ====================

  /**
   * Create a new permission
   * @param createPermissionDto - Permission creation data
   * @returns Promise<PermissionResponseDto>
   */
  async createPermission(
    createPermissionDto: CreatePermissionDto,
  ): Promise<PermissionResponseDto> {
    this.logger.enter("createPermission");
    this.logger.debug(
      `Creating permission with name: ${createPermissionDto.name}`,
    );

    try {
      // Check if permission already exists
      const existingPermission = await this.permissionRepository.findByName(
        createPermissionDto.name,
      );
      if (existingPermission) {
        this.logger.debug(
          `Permission with name '${createPermissionDto.name}' already exists`,
        );
        throw new AppException(
          ErrorCodes.PERMISSION_ALREADY_EXISTS,
          new CustomExceptionSource(this.constructor.name, "createPermission"),
        );
      }

      const permission =
        await this.permissionRepository.create(createPermissionDto);
      this.logger.debug(
        `Permission created successfully with ID: ${permission.id}`,
      );
      this.logger.exit("createPermission");
      return this.mapPermissionToResponseDto(permission);
    } catch (error) {
      this.logger.error(`Error creating permission`, error);
      if (error instanceof AppException) {
        throw error;
      }
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "createPermission",
      );
    }
  }

  /**
   * Get all permissions
   * @returns Promise<PermissionResponseDto[]>
   */
  async getAllPermissions(): Promise<PermissionResponseDto[]> {
    this.logger.enter("getAllPermissions");

    try {
      const permissions = await this.permissionRepository.findAll({
        order: { name: "ASC" },
      });
      this.logger.debug(`Retrieved ${permissions.length} permissions`);
      this.logger.exit("getAllPermissions");
      return permissions.map((permission) =>
        this.mapPermissionToResponseDto(permission),
      );
    } catch (error) {
      this.logger.error(`Error retrieving all permissions`, error);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "getAllPermissions",
      );
    }
  }

  /**
   * Get permission by ID
   * @param id - Permission ID
   * @returns Promise<PermissionResponseDto>
   */
  async getPermissionById(id: string): Promise<PermissionResponseDto> {
    this.logger.enter("getPermissionById");
    this.logger.debug(`Retrieving permission with ID: ${id}`);

    try {
      const permission = await this.permissionRepository.findById(id);
      if (!permission) {
        this.logger.debug(`Permission with ID '${id}' not found`);
        throw new AppException(
          ErrorCodes.PERMISSION_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "getPermissionById"),
        );
      }
      this.logger.debug(`Permission found: ${permission.name}`);
      this.logger.exit("getPermissionById");
      return this.mapPermissionToResponseDto(permission);
    } catch (error) {
      this.logger.error(`Error retrieving permission by ID`, error);
      if (error instanceof AppException) {
        throw error;
      }
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "getPermissionById",
      );
    }
  }

  /**
   * Delete permission
   * @param id - Permission ID
   * @returns Promise<void>
   */
  async deletePermission(id: string): Promise<void> {
    this.logger.enter("deletePermission");
    this.logger.debug(`Deleting permission with ID: ${id}`);

    try {
      const permission = await this.permissionRepository.findById(id);
      if (!permission) {
        this.logger.debug(`Permission with ID '${id}' not found for deletion`);
        throw new AppException(
          ErrorCodes.PERMISSION_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "deletePermission"),
        );
      }

      this.logger.debug(`Permission found: ${permission.name}`);
      const deleted = await this.permissionRepository.delete(id);
      if (!deleted) {
        this.logger.error(`Failed to delete permission with ID: ${id}`);
        throw new AppException(
          ErrorCodes.INTERNAL_SERVER_ERROR,
          new CustomExceptionSource(this.constructor.name, "deletePermission"),
        );
      }
      this.logger.debug(`Permission deleted successfully: ${permission.name}`);
      this.logger.exit("deletePermission");
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "deletePermission",
      );
    }
  }

  // ==================== ROLE-PERMISSION MANAGEMENT ====================

  /**
   * Assign permissions to role
   * @param roleId - Role ID
   * @param assignPermissionsDto - Permissions to assign
   * @returns Promise<RolePermissionResponseDto[]>
   */
  async assignPermissionsToRole(
    roleId: string,
    assignPermissionsDto: AssignPermissionsToRoleDto,
  ): Promise<RolePermissionResponseDto[]> {
    this.logger.enter("assignPermissionsToRole");
    this.logger.debug(
      `Assigning ${assignPermissionsDto.permissionIds.length} permissions to role: ${roleId}`,
    );

    try {
      const role = await this.roleRepository.findById(roleId);
      if (!role) {
        this.logger.debug(`Role with ID '${roleId}' not found`);
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "assignPermissionsToRole",
          ),
        );
      }

      this.logger.debug(`Role found: ${role.name}`);
      this.logger.debug(
        `Permission IDs to assign: ${JSON.stringify(assignPermissionsDto.permissionIds)}`,
      );

      const rolePermissions =
        await this.rolePermissionRepository.bulkAssignPermissionsToRole(
          roleId,
          assignPermissionsDto.permissionIds,
        );

      this.logger.debug(
        `Successfully assigned ${rolePermissions.length} permissions to role: ${role.name}`,
      );
      this.logger.exit("assignPermissionsToRole");
      return rolePermissions.map((rp) =>
        this.mapRolePermissionToResponseDto(rp),
      );
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "assignPermissionsToRole",
      );
    }
  }

  /**
   * Get role permissions
   * @param roleId - Role ID
   * @returns Promise<RolePermissionResponseDto[]>
   */
  async getRolePermissions(
    roleId: string,
  ): Promise<RolePermissionResponseDto[]> {
    this.logger.enter("getRolePermissions");
    this.logger.debug(`Retrieving permissions for role: ${roleId}`);

    try {
      const rolePermissions =
        await this.rolePermissionRepository.findByRoleId(roleId);
      this.logger.debug(
        `Found ${rolePermissions.length} permissions for role: ${roleId}`,
      );
      this.logger.exit("getRolePermissions");
      return rolePermissions.map((rp) =>
        this.mapRolePermissionToResponseDto(rp),
      );
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "getRolePermissions",
      );
    }
  }

  /**
   * Remove permission from role
   * @param roleId - Role ID
   * @param permissionId - Permission ID
   * @returns Promise<void>
   */
  async removePermissionFromRole(
    roleId: string,
    permissionId: string,
  ): Promise<void> {
    this.logger.enter("removePermissionFromRole");
    this.logger.debug(
      `Removing permission ${permissionId} from role: ${roleId}`,
    );

    try {
      const removed =
        await this.rolePermissionRepository.removePermissionFromRole(
          roleId,
          permissionId,
        );
      if (!removed) {
        this.logger.debug(
          `Permission ${permissionId} not found for role: ${roleId}`,
        );
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "removePermissionFromRole",
          ),
        );
      }
      this.logger.debug(
        `Successfully removed permission ${permissionId} from role: ${roleId}`,
      );
      this.logger.exit("removePermissionFromRole");
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "removePermissionFromRole",
      );
    }
  }

  // ==================== USER-ROLE MANAGEMENT ====================

  /**
   * Assign role to user
   * @param assignRoleDto - Role assignment data
   * @returns Promise<UserRoleResponseDto>
   */
  async assignRoleToUser(
    assignRoleDto: AssignRoleToUserDto,
  ): Promise<UserRoleResponseDto> {
    this.logger.enter("assignRoleToUser");
    this.logger.debug(
      `Assigning role to user: ${assignRoleDto.userId} with role: ${assignRoleDto.roleId}`,
    );
    try {
      const userRole = await this.userRoleRepository.assignRoleToUser(
        assignRoleDto.userId,
        assignRoleDto.roleId,
      );
      this.logger.debug(`Role assigned to user successfully: ${userRole.id}`);
      this.logger.exit("assignRoleToUser");
      return this.mapUserRoleToResponseDto(userRole);
    } catch (error) {
      this.logger.error(`Error assigning role to user`, error);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "assignRoleToUser",
      );
    }
  }

  /**
   * Get user roles
   * @param userId - User ID
   * @returns Promise<UserRoleResponseDto[]>
   */
  async getUserRoles(userId: string): Promise<UserRoleResponseDto[]> {
    this.logger.enter("getUserRoles");
    this.logger.debug(`Retrieving roles for user: ${userId}`);

    try {
      const userRoles = await this.userRoleRepository.findByUserId(userId);
      this.logger.debug(`Found ${userRoles.length} roles for user: ${userId}`);
      this.logger.exit("getUserRoles");
      return userRoles.map((ur) => this.mapUserRoleToResponseDto(ur));
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "getUserRoles",
      );
    }
  }

  /**
   * Remove role from user
   * @param userId - User ID
   * @param roleId - Role ID
   * @returns Promise<void>
   */
  async removeRoleFromUser(userId: string, roleId: string): Promise<void> {
    this.logger.enter("removeRoleFromUser");
    this.logger.debug(`Removing role ${roleId} from user: ${userId}`);

    try {
      const removed = await this.userRoleRepository.removeRoleFromUser(
        userId,
        roleId,
      );
      if (!removed) {
        this.logger.debug(`Role ${roleId} not found for user: ${userId}`);
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "removeRoleFromUser",
          ),
        );
      }
      this.logger.debug(
        `Successfully removed role ${roleId} from user: ${userId}`,
      );
      this.logger.exit("removeRoleFromUser");
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "removeRoleFromUser",
      );
    }
  }

  /**
   * Remove all roles from user (bulk delete)
   * @param userId - User ID
   * @returns Promise<number> - Number of roles removed
   */
  async removeAllRolesFromUser(userId: string): Promise<number> {
    this.logger.enter("removeAllRolesFromUser");
    this.logger.debug(`Removing all roles from user: ${userId}`);

    try {
      const sanitizedUserId = (userId ?? "").trim();
      if (!sanitizedUserId) {
        this.logger.error("removeAllRolesFromUser called with empty userId");
        throw new AppException(
          ErrorCodes.BAD_REQUEST_ERROR,
          new CustomExceptionSource(
            this.constructor.name,
            "removeAllRolesFromUser",
          ),
        );
      }
      const removedCount: number =
        await this.userRoleRepository.removeAllRolesFromUser(sanitizedUserId);
      this.logger.debug(
        `Successfully removed ${removedCount} roles from user: ${sanitizedUserId}`,
      );
      this.logger.exit("removeAllRolesFromUser");
      return removedCount;
    } catch (error) {
      this.logger.error(`Error removing all roles from user`, error);
      if (error instanceof AppException) {
        throw error;
      }
      return this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "removeAllRolesFromUser",
      );
    }
  }

  // ==================== PERMISSION CHECKING ====================

  /**
   * Check if user has specific permission
   * @param userId - User ID
   * @param resource - Resource name
   * @param action - Action name
   * @returns Promise<boolean>
   */
  async userHasPermission(
    userId: string,
    resource: string,
    action: string,
  ): Promise<boolean> {
    this.logger.enter("userHasPermission");
    this.logger.debug(
      `Checking permission for user ${userId}: ${resource}:${action}`,
    );

    try {
      const userPermissions =
        await this.permissionRepository.findByUserId(userId);
      const permissionName = `${resource}:${action}`;
      const hasPermission = userPermissions.some(
        (permission) => permission.name === permissionName,
      );
      this.logger.debug(
        `User ${userId} has permission ${permissionName}: ${hasPermission}`,
      );
      this.logger.exit("userHasPermission");
      return hasPermission;
    } catch (error) {
      this.logger.error(`Error checking user permission`, error);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "userHasPermission",
      );
    }
  }

  /**
   * Get user permissions
   * @param userId - User ID
   * @returns Promise<PermissionResponseDto[]>
   */
  async getUserPermissions(userId: string): Promise<PermissionResponseDto[]> {
    this.logger.enter("getUserPermissions");
    this.logger.debug(`Retrieving permissions for user: ${userId}`);

    try {
      const permissions = await this.permissionRepository.findByUserId(userId);
      this.logger.debug(`User ${userId} has ${permissions.length} permissions`);
      this.logger.exit("getUserPermissions");
      return permissions.map((permission) =>
        this.mapPermissionToResponseDto(permission),
      );
    } catch (error) {
      this.logger.error(`Error retrieving user permissions`, error);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "getUserPermissions",
      );
    }
  }

  /**
   * Check if user has specific role
   * @param userId - User ID
   * @param roleName - Role name
   * @returns Promise<boolean>
   */
  async userHasRole(userId: string, roleName: string): Promise<boolean> {
    this.logger.enter("userHasRole");
    this.logger.debug(`Checking role for user ${userId}: ${roleName}`);

    try {
      const normalizedTarget = (roleName ?? "").trim().toLowerCase();
      if (!normalizedTarget) {
        this.logger.debug("Empty role name provided; returning false");
        this.logger.exit("userHasRole");
        return false;
      }
      const userRoles =
        await this.userRoleRepository.getEffectiveUserRoles(userId);
      const hasRole = userRoles.some(
        (userRole) =>
          (userRole.role?.name ?? "").toLowerCase() === normalizedTarget,
      );

      this.logger.debug(`User ${userId} has role ${roleName}: ${hasRole}`);
      this.logger.exit("userHasRole");
      return hasRole;
    } catch (error) {
      this.logger.error(`Error checking user role`, error);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "userHasRole",
      );
    }
  }

  /**
   * Get role by name
   * @param name - Role name
   * @returns Promise<RoleResponseDto>
   */
  async getRoleByName(name: string): Promise<RoleResponseDto> {
    this.logger.enter("getRoleByName");
    this.logger.debug(`Retrieving role with name: ${name}`);
    try {
      const role = await this.roleRepository.findByName(name);
      if (!role) {
        this.logger.debug(`Role with name '${name}' not found`);
        throw new AppException(
          ErrorCodes.ROLE_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "getRoleByName"),
        );
      }
      this.logger.debug(`Role found: ${role.name}`);
      this.logger.exit("getRoleByName");
      return this.mapRoleToResponseDto(role);
    } catch (error) {
      this.logger.error(`Error retrieving role by name`, error);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionService",
        "getRoleByName",
      );
    }
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Map Role entity to RoleResponseDto
   * @private
   */
  private mapRoleToResponseDto(role: Role): RoleResponseDto {
    return {
      id: role.id,
      name: role.name,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
      createdBy: role.createdBy,
      updatedBy: role.updatedBy,
      isDeleted: role.isDeleted,
    };
  }

  /**
   * Map Permission entity to PermissionResponseDto
   * @private
   */
  private mapPermissionToResponseDto(
    permission: Permission,
  ): PermissionResponseDto {
    return {
      id: permission.id,
      name: permission.name,
      createdAt: permission.createdAt,
      updatedAt: permission.updatedAt,
      createdBy: permission.createdBy,
      updatedBy: permission.updatedBy,
      isDeleted: permission.isDeleted,
    };
  }

  /**
   * Map RolePermission entity to RolePermissionResponseDto
   * @private
   */
  private mapRolePermissionToResponseDto(
    rolePermission: RolePermission,
  ): RolePermissionResponseDto {
    return {
      id: rolePermission.id,
      roleId: rolePermission.roleId,
      permissionId: rolePermission.permissionId,
      createdAt: rolePermission.createdAt,
      updatedAt: rolePermission.updatedAt,
      createdBy: rolePermission.createdBy,
      updatedBy: rolePermission.updatedBy,
      permission: rolePermission.permission
        ? this.mapPermissionToResponseDto(rolePermission.permission)
        : undefined,
    };
  }

  /**
   * Map UserRole entity to UserRoleResponseDto
   * @private
   */
  private mapUserRoleToResponseDto(userRole: UserRole): UserRoleResponseDto {
    return {
      id: userRole.id,
      userId: userRole.userId,
      roleId: userRole.roleId,
      createdAt: userRole.createdAt,
      updatedAt: userRole.updatedAt,
      createdBy: userRole.createdBy,
      updatedBy: userRole.updatedBy,
      role: userRole.role
        ? this.mapRoleToResponseDto(userRole.role)
        : undefined,
    };
  }
}
