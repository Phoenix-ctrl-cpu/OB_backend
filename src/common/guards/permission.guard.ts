import { Injectable, CanActivate, ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Request } from "express";
import { PermissionService } from "@permissions/services/permission.service";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { UserGuardDto } from "@userDtos/user.dto";
import { CustomLogger } from "@logger/custom-logger";

/**
 * Guard for checking user permissions
 * @class PermissionGuard
 */
@Injectable()
export class PermissionGuard implements CanActivate {
  private readonly logger = CustomLogger.create(PermissionGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly permissionService: PermissionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    this.logger.debug("PermissionGuard: Starting permission check");

    // Get required permissions from decorator
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      "permissions",
      [context.getHandler(), context.getClass()],
    );

    this.logger.debug(
      `Required permissions: ${JSON.stringify(requiredPermissions || [])}`,
    );

    // If no permissions are required, allow access
    if (!requiredPermissions || requiredPermissions.length === 0) {
      this.logger.debug("No permissions required, allowing access");
      return true;
    }

    // Get user from request
    const request: Request = context.switchToHttp().getRequest();
    const user = request["user"] as UserGuardDto;

    if (!user?.sub) {
      this.logger.warn("No user found in request for permission check");
      throw new AppException(
        ErrorCodes.UNAUTHORIZED_ACCESS_TOKEN_ERROR,
        new CustomExceptionSource(this.constructor.name, "canActivate"),
      );
    }

    this.logger.debug(
      `Checking permissions for user: ${user.email} (ID: ${user.sub})`,
    );

    // Check if user has ALL of the required permissions
    const hasPermission = await this.checkUserPermissions(
      user.sub,
      requiredPermissions,
    );

    if (!hasPermission) {
      this.logger.warn(
        `User ${user.email} lacks required permissions: ${JSON.stringify(requiredPermissions)}`,
      );
      throw new AppException(
        ErrorCodes.INSUFFICIENT_PERMISSIONS,
        new CustomExceptionSource(this.constructor.name, "canActivate"),
      );
    }

    this.logger.debug(`User ${user.email} has all required permissions`);
    return true;
  }

  /**
   * Check if user has ALL of the required permissions (AND logic)
   * @private
   * @param userId - User ID
   * @param requiredPermissions - Array of required permissions in format "resource:action"
   * @returns Promise<boolean>
   */
  private async checkUserPermissions(
    userId: string,
    requiredPermissions: string[],
  ): Promise<boolean> {
    this.logger.debug(
      `Checking ${requiredPermissions.length} permissions for user: ${userId}`,
    );

    try {
      // Check if user has ALL required permissions (AND logic)
      for (const permission of requiredPermissions) {
        const [resource, action] = permission.split(":");
        if (!resource || !action) {
          this.logger.warn(`Invalid permission format: ${permission}`);
          return false; // Invalid permission format means user doesn't have it
        }

        this.logger.debug(`Checking permission: ${resource}:${action}`);
        const hasPermission = await this.permissionService.userHasPermission(
          userId,
          resource,
          action,
        );

        this.logger.debug(
          `Permission ${resource}:${action} - ${hasPermission ? "GRANTED" : "DENIED"}`,
        );

        if (!hasPermission) {
          this.logger.debug(
            `User ${userId} denied access due to missing permission: ${resource}:${action}`,
          );
          return false; // User doesn't have this required permission
        }
      }

      this.logger.debug(`User ${userId} has all required permissions`);
      return true; // User has all required permissions
    } catch (error) {
      // Log error but don't expose it to user
      this.logger.error(
        `Error checking user permissions for user ${userId}:`,
        error,
      );
      return false;
    }
  }
}
