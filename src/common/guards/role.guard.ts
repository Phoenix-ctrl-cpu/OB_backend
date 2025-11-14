import { Injectable, CanActivate, ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PermissionService } from "@permissions/services/permission.service";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { UserGuardDto } from "@userDtos/user.dto";
import { CustomLogger } from "@logger/custom-logger";
import { Request } from "express";

/**
 * Guard for checking user roles
 * @class RoleGuard
 */
@Injectable()
export class RoleGuard implements CanActivate {
  private readonly logger = CustomLogger.create(RoleGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly permissionService: PermissionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    this.logger.debug("RoleGuard: Starting role check");

    // Get required roles from decorator
    const requiredRoles = this.reflector.getAllAndOverride<string[]>("roles", [
      context.getHandler(),
      context.getClass(),
    ]);

    this.logger.debug(`Required roles: ${JSON.stringify(requiredRoles || [])}`);

    // If no roles are required, allow access
    if (!requiredRoles || requiredRoles.length === 0) {
      this.logger.debug("No roles required, allowing access");
      return true;
    }

    // Get user from request
    const request: Request = context.switchToHttp().getRequest();
    const user = request["user"] as UserGuardDto;

    if (!user || !user.sub) {
      this.logger.warn("No user found in request for role check");
      throw new AppException(
        ErrorCodes.UNAUTHORIZED_ACCESS_TOKEN_ERROR,
        new CustomExceptionSource(this.constructor.name, "canActivate"),
      );
    }

    this.logger.debug(
      `Checking roles for user: ${user.email} (ID: ${user.sub})`,
    );

    // Check if user has any of the required roles
    const hasRole = await this.checkUserRoles(user.sub, requiredRoles);
    if (!hasRole) {
      this.logger.warn(
        `User ${user.email} lacks required roles: ${JSON.stringify(requiredRoles)}`,
      );
      throw new AppException(
        ErrorCodes.INSUFFICIENT_PERMISSIONS,
        new CustomExceptionSource(this.constructor.name, "canActivate"),
      );
    }

    this.logger.debug(`User ${user.email} has required role`);
    return true;
  }

  /**
   * Check if user has any of the required roles
   * @private
   * @param userId - User ID
   * @param requiredRoles - Array of required role names
   * @returns Promise<boolean>
   */
  private async checkUserRoles(
    userId: string,
    requiredRoles: string[],
  ): Promise<boolean> {
    this.logger.debug(
      `Checking ${requiredRoles.length} roles for user: ${userId}`,
    );

    try {
      for (const roleName of requiredRoles) {
        this.logger.debug(`Checking role: ${roleName}`);
        const hasRole = await this.permissionService.userHasRole(
          userId,
          roleName,
        );

        this.logger.debug(
          `Role ${roleName} - ${hasRole ? "GRANTED" : "DENIED"}`,
        );

        if (hasRole) {
          this.logger.debug(`User ${userId} has required role: ${roleName}`);
          return true;
        }
      }

      this.logger.debug(
        `User ${userId} does not have any of the required roles`,
      );
      return false;
    } catch (error) {
      // Log error but don't expose it to user
      this.logger.error(`Error checking user roles for user ${userId}:`, error);
      return false;
    }
  }
}
