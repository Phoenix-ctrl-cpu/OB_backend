import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Version } from "@common/entities/version.entity";
import { VersionRepository } from "@common/repositories/version.repository";

@Module({
  imports: [TypeOrmModule.forFeature([Version])],
  providers: [VersionRepository],
  exports: [VersionRepository, TypeOrmModule],
})
export class VersioningModule {}
