import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SubjectController } from "./subject.controller";
import { SubjectService } from "./subject.service";
import { SubjectRepository } from "./repositories/subject.repository";
import { TutorSubjectRepository } from "./repositories/tutor-subject.repository";
import { StudentSubjectRepository } from "./repositories/student-subject.repository";
import { AssignmentSubjectRepository } from "../assignments/repositories/assignment-subject.repository";
import { Subject } from "./entities/subject.entity";
import { TutorSubject } from "./entities/tutor-subject.entity";
import { StudentSubject } from "./entities/student-subject.entity";
import { AssignmentSubject } from "@assignmentEntities/assignment-subject.entity";
import { User } from "@userEntities/user.entity";
import { Student } from "@userEntities/student.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { PermissionModule } from "../permissions/permission.module";
import { UserModule } from "../users/user.module";
import { RoleGuard } from "@common/guards/role.guard";
import { PermissionGuard } from "@common/guards/permission.guard";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Subject,
      TutorSubject,
      StudentSubject,
      AssignmentSubject,
      User,
      Student,
    ]),
    PermissionModule,
    forwardRef(() => UserModule),
  ],
  controllers: [SubjectController],
  providers: [
    SubjectService,
    SubjectRepository,
    TutorSubjectRepository,
    StudentSubjectRepository,
    AssignmentSubjectRepository,
    DatabaseErrorHandlerService,
    PermissionGuard,
    RoleGuard,
  ],
  exports: [
    SubjectRepository,
    TutorSubjectRepository,
    StudentSubjectRepository,
    SubjectService,
  ],
})
export class SubjectModule {}
