import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SubjectController } from "./subject.controller";
import { SubjectService } from "./subject.service";
import { SubjectRepository } from "./repositories/subject.repository";
import { TutorSubjectRepository } from "./repositories/tutor-subject.repository";
import { StudentSubjectRepository } from "./repositories/student-subject.repository";
import { Subject } from "./entities/subject.entity";
import { TutorSubject } from "./entities/tutor-subject.entity";
import { StudentSubject } from "./entities/student-subject.entity";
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
      User,
      Student,
    ]),
    PermissionModule,
    UserModule,
  ],
  controllers: [SubjectController],
  providers: [
    SubjectService,
    SubjectRepository,
    TutorSubjectRepository,
    StudentSubjectRepository,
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
