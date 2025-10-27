import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SubjectController } from "./subject.controller";
import { SubjectService } from "./subject.service";
import { SubjectRepository } from "./repositories/subject.repository";
import { TutorSubjectRepository } from "./repositories/tutor-subject.repository";
import { Subject } from "./entities/subject.entity";
import { TutorSubject } from "./entities/tutor-subject.entity";
import { User } from "../users/entities/user.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { PermissionModule } from "../permissions/permission.module";
import { UserModule } from "../users/user.module";
import { RoleGuard } from "@common/guards/role.guard";
import { PermissionGuard } from "@common/guards/permission.guard";

@Module({
  imports: [
    TypeOrmModule.forFeature([Subject, TutorSubject, User]),
    PermissionModule,
    UserModule,
  ],
  controllers: [SubjectController],
  providers: [
    SubjectService,
    SubjectRepository,
    TutorSubjectRepository,
    DatabaseErrorHandlerService,
    PermissionGuard,
    RoleGuard,
  ],
  exports: [SubjectRepository, TutorSubjectRepository, SubjectService],
})
export class SubjectModule {}
