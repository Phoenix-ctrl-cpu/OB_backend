import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PermissionController } from "./controllers/permission.controller";
import { PermissionService } from "./services/permission.service";
import { RoleRepository } from "./repositories/role.repository";
import { PermissionRepository } from "./repositories/permission.repository";
import { RolePermissionRepository } from "./repositories/role-permission.repository";
import { UserRoleRepository } from "./repositories/user-role.repository";
import { Role } from "./entities/role.entity";
import { Permission } from "./entities/permission.entity";
import { RolePermission } from "./entities/role-permission.entity";
import { UserRole } from "./entities/user-role.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";

/**
 * Permission module for managing roles, permissions, and user-role assignments
 * @class PermissionModule
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Role, Permission, RolePermission, UserRole]),
  ],
  controllers: [PermissionController],
  providers: [
    PermissionService,
    RoleRepository,
    PermissionRepository,
    RolePermissionRepository,
    UserRoleRepository,
    DatabaseErrorHandlerService,
  ],
  exports: [
    PermissionService,
    RoleRepository,
    PermissionRepository,
    RolePermissionRepository,
    UserRoleRepository,
  ],
})
export class PermissionModule {}
