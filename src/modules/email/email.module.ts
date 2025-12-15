import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EmailService } from "./email.service";
import { EmailRepository } from "../emails/repositories/email.repository";
import { Email } from "../emails/entities/email.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Email])],
  providers: [EmailService, EmailRepository],
  exports: [EmailService],
})
export class EmailModule {}
