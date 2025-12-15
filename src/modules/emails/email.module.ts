import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EmailController, PublicEmailController } from "./email.controller";
import { EmailService } from "./email.service";
import { EmailRepository } from "./repositories/email.repository";
import { Email } from "@emailEntities/email.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { PermissionModule } from "../permissions/permission.module";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RoleGuard } from "@common/guards/role.guard";
import { UserModule } from "../users/user.module";
import { EmailModule as EmailSendingModule } from "../email/email.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Email]),
    PermissionModule,
    forwardRef(() => UserModule),
    forwardRef(() => EmailSendingModule),
  ],
  controllers: [EmailController, PublicEmailController],
  providers: [
    EmailService,
    EmailRepository,
    DatabaseErrorHandlerService,
    PermissionGuard,
    RoleGuard,
  ],
  exports: [EmailRepository, EmailService],
})
export class EmailModule {}
