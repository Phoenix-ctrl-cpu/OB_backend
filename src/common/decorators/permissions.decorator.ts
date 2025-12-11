import { SetMetadata } from "@nestjs/common";

/**
 * Decorator to specify required permissions for a route
 * @param permissions - Array of permissions in format "resource:action"
 * @returns MethodDecorator
 */
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata("permissions", permissions);

/**
 * Decorator to specify required roles for a route
 * @param roles - Array of role names
 * @returns MethodDecorator
 */
export const RequireRoles = (...roles: string[]) => SetMetadata("roles", roles);
