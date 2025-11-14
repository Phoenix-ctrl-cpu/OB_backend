import { Injectable } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import { CategoryRepository } from "./repositories/category.repository";
import { Category } from "./entities/category.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";

@Injectable()
export class CategoryService {
  private readonly logger = CustomLogger.create(CategoryService.name);
  constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  async getAllCategories(): Promise<Category[]> {
    this.logger.enter("getAllCategories");
    this.logger.debug("Fetching all categories from repository");
    try {
      const categories = await this.categoryRepository.findAll();
      this.logger.debug(
        `Retrieved ${categories.length} categories from repository`,
      );
      this.logger.exit("getAllCategories");
      return categories;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting all categories: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllCategories");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllCategories",
        this.constructor.name,
      );
    }
  }

  async getCategoryById(id: string): Promise<Category | null> {
    this.logger.enter("getCategoryById");
    this.logger.debug(`Fetching category with ID: ${id}`);
    try {
      this.logger.debug("Calling repository to find category by ID");
      const category = await this.categoryRepository.findById(id);
      const resultMessage = category ? `Found - ${category.name}` : "Not found";
      this.logger.debug(`Category lookup result: ${resultMessage}`);
      this.logger.exit("getCategoryById");
      return category;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting category by id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getCategoryById");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getCategoryById",
        this.constructor.name,
      );
    }
  }
}
