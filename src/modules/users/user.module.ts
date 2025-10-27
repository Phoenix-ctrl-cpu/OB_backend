import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { UserRepository } from "./repositories/user.repository";
import { User } from "@userEntities/user.entity";
import { JwtAuthUtil } from "../../common/auth/jwt-auth.util";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RoleGuard } from "@common/guards/role.guard";
import { UserDetailsModule } from "../user-details/user-details.module";
import { EmailService } from "../email/email.service";
import { PermissionModule } from "../permissions/permission.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    UserDetailsModule,
    PermissionModule,
  ],
  controllers: [UserController],
  providers: [
    UserService,
    UserRepository,
    JwtAuthUtil,
    DatabaseErrorHandlerService,
    PermissionGuard,
    RoleGuard,
    EmailService,
  ],
  exports: [UserRepository, JwtAuthUtil, UserService, EmailService],
})
export class UserModule {}
