import { Module } from "@nestjs/common";
import { TerminusModule } from "@nestjs/terminus";
import { HealthController } from "./health.controller";
import { PermissionModule } from "@permissions/permission.module";
import { RoleGuard } from "@common/guards/role.guard";
import { PermissionGuard } from "@common/guards/permission.guard";

@Module({
  imports: [TerminusModule, PermissionModule],
  controllers: [HealthController],
  providers: [PermissionGuard, RoleGuard],
})
export class HealthModule {}
