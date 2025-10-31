import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, FindOptionsWhere, FindManyOptions, Not } from "typeorm";
import { Permission } from "@permissionEntities/permission.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { CustomLogger } from "@logger/custom-logger";

/**
 * Repository for Permission entity operations
 * @class PermissionRepository
 */
@Injectable()
export class PermissionRepository {
  private readonly logger = CustomLogger.create(PermissionRepository.name);
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  /**
   * Create a new permission
   * @param permissionData - Permission data to create
   * @returns Promise<Permission>
   */
  async create(permissionData: Partial<Permission>): Promise<Permission> {
    try {
      const permission = this.permissionRepository.create(permissionData);
      return await this.permissionRepository.save(permission);
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "create",
      );
    }
  }

  /**
   * Find permission by ID
   * @param id - Permission ID
   * @returns Promise<Permission | null>
   */
  async findById(id: string): Promise<Permission | null> {
    try {
      return await this.permissionRepository.findOne({
        where: { id },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "findById",
      );
    }
  }

  /**
   * Find permission by name
   * @param name - Permission name
   * @returns Promise<Permission | null>
   */
  async findByName(name: string): Promise<Permission | null> {
    try {
      return await this.permissionRepository.findOne({
        where: { name },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "findByName",
      );
    }
  }

  /**
   * Find permission by resource and action (legacy method for backward compatibility)
   * @param resource - Resource name
   * @param action - Action name
   * @returns Promise<Permission | null>
   */
  async findByResourceAndAction(
    resource: string,
    action: string,
  ): Promise<Permission | null> {
    try {
      const permissionName = `${resource}:${action}`;
      return await this.permissionRepository.findOne({
        where: { name: permissionName },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "findByResourceAndAction",
      );
    }
  }

  /**
   * Find all permissions with optional filters
   * @param options - Find options
   * @returns Promise<Permission[]>
   */
  async findAll(options?: FindManyOptions<Permission>): Promise<Permission[]> {
    try {
      return await this.permissionRepository.find({
        ...options,
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "findAll",
      );
    }
  }

  /**
   * Update permission by ID
   * @param id - Permission ID
   * @param updateData - Data to update
   * @returns Promise<Permission | null>
   */
  async update(
    id: string,
    updateData: Partial<Permission>,
  ): Promise<Permission | null> {
    try {
      await this.permissionRepository.update(id, updateData);
      return await this.findById(id);
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "update",
      );
    }
  }

  /**
   * Delete permission by ID
   * @param id - Permission ID
   * @returns Promise<boolean>
   */
  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.permissionRepository.delete(id);
      return result.affected > 0;
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "delete",
      );
    }
  }

  /**
   * Check if permission exists by resource and action
   * @param resource - Resource name
   * @param action - Action name
   * @param excludeId - ID to exclude from check
   * @returns Promise<boolean>
   */
  async existsByResourceAndAction(
    resource: string,
    action: string,
    excludeId?: string,
  ): Promise<boolean> {
    try {
      const permissionName = `${resource}:${action}`;
      const where: FindOptionsWhere<Permission> = {
        name: permissionName,
      };
      if (excludeId) {
        where.id = Not(excludeId);
      }
      const count = await this.permissionRepository.count({ where });
      return count > 0;
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "existsByResourceAndAction",
      );
    }
  }

  /**
   * Find permissions by role ID
   * @param roleId - Role ID
   * @returns Promise<Permission[]>
   */
  async findByRoleId(roleId: string): Promise<Permission[]> {
    try {
      return await this.permissionRepository
        .createQueryBuilder("permission")
        .leftJoin("permission.rolePermissions", "rolePermission")
        .where("rolePermission.roleId = :roleId", { roleId })
        .andWhere("permission.isDeleted = :permissionDeleted", {
          permissionDeleted: false,
        })
        .getMany();
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "findByRoleId",
      );
    }
  }

  /**
   * Find permissions by user ID
   * @param userId - User ID
   * @returns Promise<Permission[]>
   */
  async findByUserId(userId: string): Promise<Permission[]> {
    try {
      return await this.permissionRepository
        .createQueryBuilder("permission")
        .leftJoin("permission.rolePermissions", "rolePermission")
        .leftJoin("rolePermission.role", "role")
        .leftJoin("role.userRoles", "userRole")
        .where("userRole.userId = :userId", { userId })
        .andWhere("permission.isDeleted = :permissionDeleted", {
          permissionDeleted: false,
        })
        .andWhere("role.isDeleted = :roleDeleted", { roleDeleted: false })
        .getMany();
    } catch (error) {
      this.logger.error(`Error finding permissions by user ID`, error);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "findByUserId",
      );
    }
  }

  /**
   * Find permissions by module
   * @param module - Module name
   * @returns Promise<Permission[]>
   */
  async findByModule(module: string): Promise<Permission[]> {
    try {
      // Since we don't have a module field, we'll filter by permission names that start with the module
      return await this.permissionRepository
        .createQueryBuilder("permission")
        .where("permission.name LIKE :modulePattern", {
          modulePattern: `${module}:%`,
        })
        .orderBy("permission.name", "ASC")
        .getMany();
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "PermissionRepository",
        "findByModule",
      );
    }
  }
}
