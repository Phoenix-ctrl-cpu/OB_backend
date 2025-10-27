import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserDetailsController } from "./user-details.controller";
import { UserDetailsService } from "./user-details.service";
import { UserDetailsRepository } from "./repositories/user-details.repository";
import { UserDetails } from "@userDetailsEntities/user-details.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";

@Module({
  imports: [TypeOrmModule.forFeature([UserDetails])],
  controllers: [UserDetailsController],
  providers: [
    UserDetailsService,
    UserDetailsRepository,
    DatabaseErrorHandlerService,
  ],
  exports: [UserDetailsRepository, UserDetailsService],
})
export class UserDetailsModule {}
