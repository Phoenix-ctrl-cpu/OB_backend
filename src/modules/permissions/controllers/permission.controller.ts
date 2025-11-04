import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpStatus,
  Res,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiSecurity,
  ApiBody,
  ApiExcludeController,
} from "@nestjs/swagger";
import { Response } from "express";
import { RequestMethod } from "@nestjs/common";
import { PermissionService } from "../services/permission.service";
import { BaseController } from "@common/controller/base.controller";
import { RequireRoles } from "@common/decorators/permissions.decorator";
import { RoleGuard } from "@common/guards/role.guard";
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

/**
 * Controller for managing permissions, roles, and user-role assignments
 * @class PermissionController
 */
@ApiExcludeController() // Hide entire controller from Swagger
@ApiTags("Permission Management")
@ApiSecurity("apiSecretKey")
@ApiBearerAuth("accessToken")
@UseGuards(RoleGuard) // Apply role guard at controller level
@RequireRoles("Admin", "admin") // Allow both for backward compatibility
@Controller("permissions")
export class PermissionController extends BaseController {
  constructor(private readonly permissionService: PermissionService) {
    super(PermissionController.name);
  }

  // ==================== ROLE ENDPOINTS ====================

  @Post("roles")
  @ApiOperation({ summary: "Create a new role" })
  @ApiBody({ type: CreateRoleDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Role created successfully",
    type: RoleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: "Invalid input data",
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: "Role name already exists",
  })
  async createRole(@Res() res: Response, @Body() createRoleDto: CreateRoleDto) {
    return this.handleRequest(
      res,
      "createRole",
      () => this.permissionService.createRole(createRoleDto),
      RequestMethod.POST,
    );
  }

  @Get("roles")
  @ApiOperation({ summary: "Get all roles" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Roles retrieved successfully",
    type: [RoleResponseDto],
  })
  async getAllRoles(@Res() res: Response) {
    return this.handleRequest(
      res,
      "getAllRoles",
      () => this.permissionService.getAllRoles(),
      RequestMethod.GET,
    );
  }

  @Get("roles/:id")
  @ApiOperation({ summary: "Get role by ID" })
  @ApiParam({ name: "id", description: "Role ID" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Role retrieved successfully",
    type: RoleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Role not found",
  })
  async getRoleById(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "getRoleById",
      () => this.permissionService.getRoleById(id),
      RequestMethod.GET,
    );
  }

  @Put("roles/:id")
  @ApiOperation({ summary: "Update role" })
  @ApiParam({ name: "id", description: "Role ID" })
  @ApiBody({ type: UpdateRoleDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Role updated successfully",
    type: RoleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Role not found",
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: "Role name already exists",
  })
  async updateRole(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return this.handleRequest(
      res,
      "updateRole",
      () => this.permissionService.updateRole(id, updateRoleDto),
      RequestMethod.PUT,
    );
  }

  @Delete("roles/:id")
  @ApiOperation({ summary: "Delete role" })
  @ApiParam({ name: "id", description: "Role ID" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Role deleted successfully",
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Role not found",
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: "Cannot delete system role",
  })
  async deleteRole(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "deleteRole",
      async () => {
        await this.permissionService.deleteRole(id);
        return { success: true };
      },
      RequestMethod.DELETE,
    );
  }

  // ==================== PERMISSION ENDPOINTS ====================

  @Post("permissions")
  @ApiOperation({ summary: "Create a new permission" })
  @ApiBody({ type: CreatePermissionDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Permission created successfully",
    type: PermissionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: "Invalid input data",
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: "Permission already exists",
  })
  async createPermission(
    @Res() res: Response,
    @Body() createPermissionDto: CreatePermissionDto,
  ) {
    return this.handleRequest(
      res,
      "createPermission",
      () => this.permissionService.createPermission(createPermissionDto),
      RequestMethod.POST,
    );
  }

  @Get("permissions")
  @ApiOperation({ summary: "Get all permissions" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Permissions retrieved successfully",
    type: [PermissionResponseDto],
  })
  async getAllPermissions(@Res() res: Response) {
    return this.handleRequest(
      res,
      "getAllPermissions",
      () => this.permissionService.getAllPermissions(),
      RequestMethod.GET,
    );
  }

  @Get("permissions/:id")
  @ApiOperation({ summary: "Get permission by ID" })
  @ApiParam({ name: "id", description: "Permission ID" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Permission retrieved successfully",
    type: PermissionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Permission not found",
  })
  async getPermissionById(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "getPermissionById",
      () => this.permissionService.getPermissionById(id),
      RequestMethod.GET,
    );
  }

  @Delete("permissions/:id")
  @ApiOperation({ summary: "Delete permission" })
  @ApiParam({ name: "id", description: "Permission ID" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Permission deleted successfully",
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Permission not found",
  })
  async deletePermission(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "deletePermission",
      async () => {
        await this.permissionService.deletePermission(id);
        return { success: true };
      },
      RequestMethod.DELETE,
    );
  }

  // ==================== ROLE-PERMISSION ENDPOINTS ====================

  @Post("roles/:roleId/permissions")
  @ApiOperation({ summary: "Assign permissions to role" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiBody({ type: AssignPermissionsToRoleDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Permissions assigned to role successfully",
    type: [RolePermissionResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Role not found",
  })
  async assignPermissionsToRole(
    @Res() res: Response,
    @Param("roleId") roleId: string,
    @Body() assignPermissionsDto: AssignPermissionsToRoleDto,
  ) {
    return this.handleRequest(
      res,
      "assignPermissionsToRole",
      () =>
        this.permissionService.assignPermissionsToRole(
          roleId,
          assignPermissionsDto,
        ),
      RequestMethod.POST,
    );
  }

  @Get("roles/:roleId/permissions")
  @ApiOperation({ summary: "Get role permissions" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Role permissions retrieved successfully",
    type: [RolePermissionResponseDto],
  })
  async getRolePermissions(
    @Res() res: Response,
    @Param("roleId") roleId: string,
  ) {
    return this.handleRequest(
      res,
      "getRolePermissions",
      () => this.permissionService.getRolePermissions(roleId),
      RequestMethod.GET,
    );
  }

  @Delete("roles/:roleId/permissions/:permissionId")
  @ApiOperation({ summary: "Remove permission from role" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiParam({ name: "permissionId", description: "Permission ID" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Permission removed from role successfully",
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Role or permission not found",
  })
  async removePermissionFromRole(
    @Res() res: Response,
    @Param("roleId") roleId: string,
    @Param("permissionId") permissionId: string,
  ) {
    return this.handleRequest(
      res,
      "removePermissionFromRole",
      async () => {
        await this.permissionService.removePermissionFromRole(
          roleId,
          permissionId,
        );
        return { success: true };
      },
      RequestMethod.DELETE,
    );
  }

  // ==================== USER-ROLE ENDPOINTS ====================

  @Post("users/roles")
  @ApiOperation({ summary: "Assign role to user" })
  @ApiBody({ type: AssignRoleToUserDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Role assigned to user successfully",
    type: UserRoleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: "Invalid input data",
  })
  async assignRoleToUser(
    @Res() res: Response,
    @Body() assignRoleDto: AssignRoleToUserDto,
  ) {
    return this.handleRequest(
      res,
      "assignRoleToUser",
      () => this.permissionService.assignRoleToUser(assignRoleDto),
      RequestMethod.POST,
    );
  }

  @Get("users/:userId/roles")
  @ApiOperation({ summary: "Get user roles" })
  @ApiParam({ name: "userId", description: "User ID" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "User roles retrieved successfully",
    type: [UserRoleResponseDto],
  })
  async getUserRoles(@Res() res: Response, @Param("userId") userId: string) {
    return this.handleRequest(
      res,
      "getUserRoles",
      () => this.permissionService.getUserRoles(userId),
      RequestMethod.GET,
    );
  }

  @Delete("users/:userId/roles/:roleId")
  @ApiOperation({ summary: "Remove role from user" })
  @ApiParam({ name: "userId", description: "User ID" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Role removed from user successfully",
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "User or role not found",
  })
  async removeRoleFromUser(
    @Res() res: Response,
    @Param("userId") userId: string,
    @Param("roleId") roleId: string,
  ) {
    return this.handleRequest(
      res,
      "removeRoleFromUser",
      async () => {
        await this.permissionService.removeRoleFromUser(userId, roleId);
        return { success: true };
      },
      RequestMethod.DELETE,
    );
  }

  // ==================== PERMISSION CHECKING ENDPOINTS ====================

  @Get("users/:userId/permissions")
  @ApiOperation({ summary: "Get user permissions" })
  @ApiParam({ name: "userId", description: "User ID" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "User permissions retrieved successfully",
    type: [PermissionResponseDto],
  })
  async getUserPermissions(
    @Res() res: Response,
    @Param("userId") userId: string,
  ) {
    return this.handleRequest(
      res,
      "getUserPermissions",
      () => this.permissionService.getUserPermissions(userId),
      RequestMethod.GET,
    );
  }

  @Get("users/:userId/permissions/check")
  @ApiOperation({ summary: "Check if user has specific permission" })
  @ApiParam({ name: "userId", description: "User ID" })
  @ApiQuery({ name: "resource", description: "Resource name" })
  @ApiQuery({ name: "action", description: "Action name" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Permission check result",
    schema: {
      type: "object",
      properties: {
        hasPermission: { type: "boolean" },
        message: { type: "string" },
      },
    },
  })
  async checkUserPermission(
    @Res() res: Response,
    @Param("userId") userId: string,
    @Query("resource") resource: string,
    @Query("action") action: string,
  ) {
    return this.handleRequest(
      res,
      "checkUserPermission",
      async () => {
        const hasPermission = await this.permissionService.userHasPermission(
          userId,
          resource,
          action,
        );
        return {
          hasPermission,
          message: hasPermission
            ? "User has permission"
            : "User does not have permission",
        };
      },
      RequestMethod.GET,
    );
  }

  @Get("users/:userId/roles/check")
  @ApiOperation({ summary: "Check if user has specific role" })
  @ApiParam({ name: "userId", description: "User ID" })
  @ApiQuery({ name: "roleName", description: "Role name" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Role check result",
    schema: {
      type: "object",
      properties: {
        hasRole: { type: "boolean" },
        message: { type: "string" },
      },
    },
  })
  async checkUserRole(
    @Res() res: Response,
    @Param("userId") userId: string,
    @Query("roleName") roleName: string,
  ) {
    return this.handleRequest(
      res,
      "checkUserRole",
      async () => {
        const hasRole = await this.permissionService.userHasRole(
          userId,
          roleName,
        );
        return {
          hasRole,
          message: hasRole ? "User has role" : "User does not have role",
        };
      },
      RequestMethod.GET,
    );
  }
}
