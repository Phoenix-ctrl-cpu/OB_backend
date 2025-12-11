import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserRole } from "@permissionEntities/user-role.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { CustomLogger } from "@logger/custom-logger";

/**
 * Repository for UserRole entity operations
 * @class UserRoleRepository
 */
@Injectable()
export class UserRoleRepository {
  private readonly logger = CustomLogger.create(UserRoleRepository.name);
  constructor(
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  /**
   * Create a new user role
   * @param userRoleData - User role data to create
   * @returns Promise<UserRole>
   */
  async create(userRoleData: Partial<UserRole>): Promise<UserRole> {
    try {
      const userRole = this.userRoleRepository.create({
        ...userRoleData,
      });
      return await this.userRoleRepository.save(userRole);
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
        "create",
      );
    }
  }

  /**
   * Find user role by user ID and role ID
   * @param userId - User ID
   * @param roleId - Role ID
   * @returns Promise<UserRole | null>
   */
  async findByUserAndRole(
    userId: string,
    roleId: string,
  ): Promise<UserRole | null> {
    try {
      this.logger.enter("findByUserAndRole");
      this.logger.debug(
        `Finding user role by user ID and role ID: ${userId} and ${roleId}`,
      );
      return await this.userRoleRepository.findOne({
        where: { userId, roleId },
      });
    } catch (error) {
      this.logger.error(
        `Error finding user role by user ID and role ID`,
        error,
      );
      this.logger.exit("findByUserAndRole");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
        "findByUserAndRole",
      );
    }
  }

  /**
   * Find all user roles by user ID
   * @param userId - User ID
   * @returns Promise<UserRole[]>
   */
  async findByUserId(userId: string): Promise<UserRole[]> {
    try {
      return await this.userRoleRepository.find({
        where: { userId },
        relations: ["role"],
        order: { createdAt: "ASC" },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
        "findByUserId",
      );
    }
  }

  /**
   * Find all user roles by role ID
   * @param roleId - Role ID
   * @returns Promise<UserRole[]>
   */
  async findByRoleId(roleId: string): Promise<UserRole[]> {
    try {
      return await this.userRoleRepository.find({
        where: { roleId },
        relations: ["user"],
        order: { createdAt: "ASC" },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
        "findByRoleId",
      );
    }
  }

  /**
   * Find active user roles by user ID
   * @param userId - User ID
   * @returns Promise<UserRole[]>
   */
  async findActiveByUserId(userId: string): Promise<UserRole[]> {
    try {
      return await this.userRoleRepository.find({
        where: {
          userId,
        },
        relations: ["role"],
        order: { createdAt: "ASC" },
      });
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
        "findActiveByUserId",
      );
    }
  }

  /**
   * Assign role to user
   * @param userId - User ID
   * @param roleId - Role ID
   * @param expiresAt - Optional expiration date
   * @returns Promise<UserRole>
   */
  async assignRoleToUser(userId: string, roleId: string): Promise<UserRole> {
    try {
      this.logger.enter("assignRoleToUser");
      this.logger.debug(
        `Assigning role to user: ${userId} with role: ${roleId}`,
      );
      // Check if already exists
      const existing = await this.findByUserAndRole(userId, roleId);
      if (existing) {
        this.logger.debug(
          `Role already exists for user: ${userId} with role: ${roleId}`,
        );
        this.logger.exit("assignRoleToUser");
        return await this.userRoleRepository.save(existing);
      }

      // Create new
      this.logger.debug(
        `Creating new role for user: ${userId} with role: ${roleId}`,
      );
      this.logger.exit("assignRoleToUser");
      return await this.create({
        userId,
        roleId,
      });
    } catch (error) {
      this.logger.error(`Error assigning role to user`, error);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
        "assignRoleToUser",
      );
    }
  }

  /**
   * Remove role from user
   * @param userId - User ID
   * @param roleId - Role ID
   * @returns Promise<boolean>
   */
  async removeRoleFromUser(userId: string, roleId: string): Promise<boolean> {
    try {
      const userRole = await this.findByUserAndRole(userId, roleId);
      if (!userRole) {
        return false;
      }

      const result = await this.userRoleRepository.delete(userRole.id);
      return result.affected > 0;
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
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
    try {
      this.logger.enter("removeAllRolesFromUser");
      this.logger.debug(`Removing all roles from user: ${userId}`);

      const deleteResult = await this.userRoleRepository
        .createQueryBuilder()
        .delete()
        .from(UserRole)
        .where("userId = :userId", { userId })
        .execute();
      const affectedCount = deleteResult.affected || 0;

      this.logger.debug(`Removed ${affectedCount} roles from user: ${userId}`);
      this.logger.exit("removeAllRolesFromUser");

      return affectedCount;
    } catch (error) {
      this.logger.error(`Error removing all roles from user`, error);
      return this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
        "removeAllRolesFromUser",
      );
    }
  }

  /**
   * Update user role status
   * @param userId - User ID
   * @param roleId - Role ID
   * @param isActive - Active status
   * @returns Promise<UserRole | null>
   */
  async updateStatus(userId: string, roleId: string): Promise<UserRole | null> {
    try {
      const userRole = await this.findByUserAndRole(userId, roleId);
      if (!userRole) {
        return null;
      }

      return await this.userRoleRepository.save(userRole);
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
        "updateStatus",
      );
    }
  }

  /**
   * Check if user has role
   * @param userId - User ID
   * @param roleId - Role ID
   * @returns Promise<boolean>
   */
  async userHasRole(userId: string, roleId: string): Promise<boolean> {
    try {
      const userRole = await this.userRoleRepository.findOne({
        where: {
          userId,
          roleId,
        },
      });

      if (!userRole) {
        return false;
      }

      return true;
    } catch (error) {
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
        "userHasRole",
      );
    }
  }

  /**
   * Get user's effective roles (active and not expired)
   * @param userId - User ID
   * @returns Promise<UserRole[]>
   */
  async getEffectiveUserRoles(userId: string): Promise<UserRole[]> {
    try {
      return await this.userRoleRepository
        .createQueryBuilder("userRoles")
        .leftJoinAndSelect("userRoles.role", "role")
        .where("userRoles.userId = :userId", { userId })
        .getMany();
    } catch (error) {
      this.logger.error(`Error getting effective user roles`, error);
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "UserRoleRepository",
        "getEffectiveUserRoles",
      );
    }
  }
}
