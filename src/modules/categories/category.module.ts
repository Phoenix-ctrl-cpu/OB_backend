import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CategoryController } from "./category.controller";
import { CategoryService } from "./category.service";
import { CategoryRepository } from "./repositories/category.repository";
import { Category } from "./entities/category.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";

@Module({
  imports: [TypeOrmModule.forFeature([Category])],
  controllers: [CategoryController],
  providers: [CategoryService, CategoryRepository, DatabaseErrorHandlerService],
  exports: [CategoryService, CategoryRepository],
})
export class CategoryModule {}
