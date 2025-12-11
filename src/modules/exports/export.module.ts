import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ExportController } from "./export.controller";
import { ExportService } from "./export.service";
import { AssignmentSession } from "@assignmentEntities/assignment-session.entity";
import { Student } from "@userEntities/student.entity";
import { Assignment } from "@assignmentEntities/assignment.entity";
import { User } from "@userEntities/user.entity";
import { PermissionModule } from "../permissions/permission.module";
import { RoleGuard } from "@common/guards/role.guard";
import { PermissionGuard } from "@common/guards/permission.guard";

@Module({
  imports: [
    TypeOrmModule.forFeature([AssignmentSession, Student, Assignment, User]),
    PermissionModule,
  ],
  controllers: [ExportController],
  providers: [ExportService, RoleGuard, PermissionGuard],
  exports: [ExportService],
})
export class ExportModule {}
