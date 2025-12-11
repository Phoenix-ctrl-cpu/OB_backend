import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { StudentController } from "./student.controller";
import { ParentController } from "./parent.controller";
import { UserRepository } from "./repositories/user.repository";
import { StudentRepository } from "./repositories/student.repository";
import { ParentRepository } from "./repositories/parent.repository";
import { StudentParentRepository } from "./repositories/student-parent.repository";
import { User } from "@userEntities/user.entity";
import { Student } from "./entities/student.entity";
import { Parent } from "./entities/parent.entity";
import { StudentParent } from "./entities/student-parent.entity";
import { JwtAuthUtil } from "@common/auth/jwt-auth.util";
import { EmailService } from "../email/email.service";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { UserDetailsModule } from "../user-details/user-details.module";
import { PermissionModule } from "../permissions/permission.module";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RoleGuard } from "@common/guards/role.guard";
import { StudentService } from "./student.service";
import { ParentService } from "./parent.service";
import { AssignmentModule } from "../assignments/assignment.module";
import { Email } from "@emailEntities/email.entity";
import { EmailRepository } from "../emails/repositories/email.repository";

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Student, Parent, StudentParent, Email]),
    UserDetailsModule,
    PermissionModule,
    forwardRef(() => AssignmentModule),
  ],
  controllers: [UserController, StudentController, ParentController],
  providers: [
    UserService,
    StudentService,
    ParentService,
    UserRepository,
    StudentRepository,
    ParentRepository,
    StudentParentRepository,
    JwtAuthUtil,
    EmailService,
    EmailRepository,
    DatabaseErrorHandlerService,
    PermissionGuard,
    RoleGuard,
  ],
  exports: [
    UserRepository,
    StudentRepository,
    ParentRepository,
    StudentParentRepository,
    UserService,
    StudentService,
    ParentService,
    JwtAuthUtil,
    EmailService,
    EmailRepository,
  ],
})
export class UserModule {}
