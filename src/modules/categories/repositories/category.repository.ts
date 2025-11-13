import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { Category } from "@categoryEntities/category.entity";

@Injectable()
export class CategoryRepository {
  protected readonly logger = CustomLogger.create(CategoryRepository.name);
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async findAll(): Promise<Category[]> {
    this.logger.debug("Fetching all non-deleted categories");
    const categories = await this.categoryRepository.find({
      where: { isDeleted: false },
      order: { name: "ASC" },
    });
    this.logger.debug(`
      Retrieved ${categories.length} categories from database`);
    return categories;
  }

  async findById(id: string): Promise<Category | null> {
    this.logger.debug(`Finding category by ID: ${id}`);
    const category = await this.categoryRepository.findOne({
      where: { id, isDeleted: false },
    });
    const resultMessage = category ? `Found - ${category.name}` : "Not found";
    this.logger.debug(`Category lookup result: ${resultMessage}`);
    return category;
  }

  async findByName(name: string): Promise<Category | null> {
    this.logger.debug(`Finding category by name: ${name}`);
    const category = await this.categoryRepository.findOne({
      where: { name, isDeleted: false },
    });
    const resultMessage = category ? `Found - ${category.name}` : "Not found";
    this.logger.debug(`Category lookup result: ${resultMessage}`);
    return category;
  }

  async createCategory(createData: Partial<Category>): Promise<Category> {
    this.logger.debug(
      `Creating category with data: ${JSON.stringify({
        name: createData.name,
        description: createData.description,
      })}`,
    );
    const newCategory = this.categoryRepository.create(createData);
    const savedCategory = await this.categoryRepository.save(newCategory);
    this.logger.debug(
      `Category created successfully with ID: ${savedCategory.id}`,
    );
    return savedCategory;
  }
}
