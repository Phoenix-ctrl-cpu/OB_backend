import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { IssueController } from "./issue.controller";
import { IssueService } from "./issue.service";
import { IssueRepository } from "./repositories/issue.repository";
import { Issue } from "./entities/issue.entity";
import { JwtAuthUtil } from "../../common/auth/jwt-auth.util";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { PermissionModule } from "../permissions/permission.module";
import { CategoryModule } from "../categories/category.module";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RoleGuard } from "@common/guards/role.guard";

@Module({
  imports: [
    TypeOrmModule.forFeature([Issue]),
    PermissionModule,
    CategoryModule,
  ],
  controllers: [IssueController],
  providers: [
    IssueService,
    IssueRepository,
    JwtAuthUtil,
    DatabaseErrorHandlerService,
    PermissionGuard,
    RoleGuard,
  ],
  exports: [IssueRepository, JwtAuthUtil],
})
export class IssueModule {}
