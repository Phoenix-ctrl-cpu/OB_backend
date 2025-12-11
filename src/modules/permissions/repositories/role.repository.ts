import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, FindOptionsWhere, FindManyOptions, Not } from "typeorm";
import { Role } from "@permissionEntities/role.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";

/**
 * Repository for Role entity operations
 * @class RoleRepository
 */
@Injectable()
export class RoleRepository {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  /**
   * Create a new role
   * @param roleData - Role data to create
   * @returns Promise<Role>
   */
  async create(roleData: Partial<Role>): Promise<Role> {
    try {
      const role = this.roleRepository.create(roleData);
      return await this.roleRepository.save(role);
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RoleRepository",
        "create",
      );
    }
  }

  /**
   * Find role by ID
   * @param id - Role ID
   * @returns Promise<Role | null>
   */
  async findById(id: string): Promise<Role | null> {
    try {
      return await this.roleRepository.findOne({
        where: { id },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RoleRepository",
        "findById",
      );
    }
  }

  /**
   * Find role by name
   * @param name - Role name
   * @returns Promise<Role | null>
   */
  async findByName(name: string): Promise<Role | null> {
    try {
      return await this.roleRepository.findOne({
        where: { name },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RoleRepository",
        "findByName",
      );
    }
  }

  /**
   * Find all roles with optional filters
   * @param options - Find options
   * @returns Promise<Role[]>
   */
  async findAll(options?: FindManyOptions<Role>): Promise<Role[]> {
    try {
      return await this.roleRepository.find({
        ...options,
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RoleRepository",
        "findAll",
      );
    }
  }

  /**
   * Update role by ID
   * @param id - Role ID
   * @param updateData - Data to update
   * @returns Promise<Role | null>
   */
  async update(id: string, updateData: Partial<Role>): Promise<Role | null> {
    try {
      await this.roleRepository.update(id, updateData);
      return await this.findById(id);
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RoleRepository",
        "update",
      );
    }
  }

  /**
   * Delete role by ID
   * @param id - Role ID
   * @returns Promise<boolean>
   */
  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.roleRepository.delete(id);
      return result.affected > 0;
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RoleRepository",
        "delete",
      );
    }
  }

  /**
   * Check if role exists by name
   * @param name - Role name
   * @param excludeId - ID to exclude from check
   * @returns Promise<boolean>
   */
  async existsByName(name: string, excludeId?: string): Promise<boolean> {
    try {
      const where: FindOptionsWhere<Role> = { name };
      if (excludeId) {
        where.id = Not(excludeId);
      }
      const count = await this.roleRepository.count({ where });
      return count > 0;
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RoleRepository",
        "existsByName",
      );
    }
  }

  /**
   * Find roles by user ID
   * @param userId - User ID
   * @returns Promise<Role[]>
   */
  async findByUserId(userId: string): Promise<Role[]> {
    try {
      return await this.roleRepository
        .createQueryBuilder("role")
        .leftJoin("role.userRoles", "userRole")
        .where("userRole.userId = :userId", { userId })
        .andWhere("(userRole.expiresAt IS NULL OR userRole.expiresAt > :now)", {
          now: new Date(),
        })
        .getMany();
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "RoleRepository",
        "findByUserId",
      );
    }
  }
}
