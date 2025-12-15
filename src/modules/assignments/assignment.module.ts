import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AssignmentController } from "./assignment.controller";
import { AssignmentService } from "./assignment.service";
import { AssignmentSessionController } from "./assignment-session.controller";
import { AssignmentSessionService } from "./assignment-session.service";
import { AssignmentRepository } from "./repositories/assignment.repository";
import { AssignmentStudentRepository } from "./repositories/assignment-student.repository";
import { AssignmentSubjectRepository } from "./repositories/assignment-subject.repository";
import { AssignmentSessionRepository } from "./repositories/assignment-session.repository";
import { Assignment } from "./entities/assignment.entity";
import { AssignmentStudent } from "./entities/assignment-student.entity";
import { AssignmentSubject } from "./entities/assignment-subject.entity";
import { AssignmentSession } from "./entities/assignment-session.entity";
import { StudentParent } from "@userEntities/student-parent.entity";
import { StudentParentRepository } from "@userRepositories/student-parent.repository";
import { Student } from "@userEntities/student.entity";
import { StudentRepository } from "@userRepositories/student.repository";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { PermissionModule } from "../permissions/permission.module";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RoleGuard } from "@common/guards/role.guard";
import { UserModule } from "../users/user.module";
import { SubjectModule } from "../subjects/subject.module";
import { UserDetailsModule } from "../user-details/user-details.module";
import { EmailModule } from "../emails/email.module";
import { EmailModule as EmailSendingModule } from "../email/email.module";
import { VersioningModule } from "../../common/modules/versioning.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Assignment,
      AssignmentStudent,
      AssignmentSubject,
      AssignmentSession,
      StudentParent,
      Student,
    ]),
    VersioningModule,
    PermissionModule,
    forwardRef(() => UserModule),
    SubjectModule,
    UserDetailsModule,
    forwardRef(() => EmailModule),
    forwardRef(() => EmailSendingModule),
  ],
  controllers: [AssignmentController, AssignmentSessionController],
  providers: [
    AssignmentService,
    AssignmentSessionService,
    AssignmentRepository,
    AssignmentStudentRepository,
    AssignmentSubjectRepository,
    AssignmentSessionRepository,
    StudentParentRepository,
    StudentRepository,
    DatabaseErrorHandlerService,
    PermissionGuard,
    RoleGuard,
  ],
  exports: [
    AssignmentRepository,
    AssignmentStudentRepository,
    AssignmentSubjectRepository,
    AssignmentSessionRepository,
    AssignmentService,
    AssignmentSessionService,
  ],
})
export class AssignmentModule {}
