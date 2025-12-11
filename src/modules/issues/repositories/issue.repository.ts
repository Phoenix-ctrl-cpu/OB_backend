import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { Issue } from "@issueEntities/issue.entity";
import { BasePaginatedRepository } from "../../../common/repositories/base-paginated.repository";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";
import { PaginationConfig } from "@common/config/pagination.config";

@Injectable()
export class IssueRepository extends BasePaginatedRepository<Issue> {
  protected readonly logger = CustomLogger.create(IssueRepository.name);
  protected readonly entityName = "issue";
  protected readonly searchField: keyof Issue = "title";

  constructor(
    @InjectRepository(Issue)
    protected readonly repository: Repository<Issue>,
  ) {
    super();
  }

  // Expose issueRepository for backward compatibility with existing code
  private get issueRepository(): Repository<Issue> {
    return this.repository;
  }

  async createIssue(createData: Partial<Issue>): Promise<Issue> {
    this.logger.debug(
      `Creating issue with data: ${JSON.stringify({
        title: createData.title,
        description: createData.description,
        categoryId: createData.categoryId,
        createdBy: createData.createdBy,
      })}`,
    );
    const newIssue = this.issueRepository.create(createData);
    const savedIssue = await this.issueRepository.save(newIssue);
    this.logger.debug(`Issue created successfully with ID: ${savedIssue.id}`);
    return savedIssue;
  }

  async findAll(): Promise<Issue[]> {
    this.logger.debug(
      "Fetching all non-deleted issues ordered by creation date",
    );
    const issues = await this.issueRepository.find({
      where: { isDeleted: false },
      order: { createdAt: "DESC" },
    });
    this.logger.debug(`Retrieved ${issues.length} issues from database`);
    return issues;
  }

  async findById(id: string): Promise<Issue | null> {
    this.logger.debug(`Finding issue by ID: ${id}`);
    const issue = await this.issueRepository.findOne({
      where: { id, isDeleted: false },
    });
    const resultMessage = issue ? `Found - ${issue.title}` : "Not found";
    this.logger.debug(`Issue lookup result: ${resultMessage}`);
    return issue;
  }

  async updateIssue(
    id: string,
    updateData: Partial<Issue>,
  ): Promise<Issue | null> {
    this.logger.debug(
      `Updating issue with ID: ${id} with data: ${JSON.stringify({
        title: updateData.title,
        description: updateData.description,
        categoryId: updateData.categoryId,
        updatedBy: updateData.updatedBy,
      })}`,
    );
    await this.issueRepository.update(id, updateData);
    this.logger.debug(`Issue update completed, fetching updated issue`);
    return this.findById(id);
  }

  async deleteIssue(id: string): Promise<void> {
    await this.issueRepository.delete(id);
  }

  async softDeleteIssue(id: string, deletedBy?: string): Promise<Issue | null> {
    this.logger.debug(
      `Soft deleting issue with ID: ${id} by user: ${deletedBy || "system"}`,
    );
    const updateData: Partial<Issue> = { isDeleted: true };
    if (deletedBy) {
      updateData.updatedBy = deletedBy;
    }
    this.logger.debug(`Soft delete update data: ${JSON.stringify(updateData)}`);
    await this.issueRepository.update(id, updateData);
    this.logger.debug(`Issue soft deleted successfully`);
    return this.findById(id);
  }

  async findByCategory(categoryId: string): Promise<Issue[]> {
    this.logger.debug(`Finding issues by category ID: ${categoryId}`);
    const issues = await this.issueRepository.find({
      where: { categoryId, isDeleted: false },
      order: { createdAt: "DESC" },
    });
    this.logger.debug(
      `Found ${issues.length} issues in category ID: ${categoryId}`,
    );
    return issues;
  }

  async findAndCountPaginated(
    queryDto: BaseSearchPaginationDto,
  ): Promise<[Issue[], number]> {
    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;
    const sortBy = queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY;
    const sortOrder = queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER;
    const searchParam = queryDto.searchParam;

    const skip = (page - 1) * limit;

    this.logger.debug(
      `Calculated skip: ${skip}, sortBy: ${sortBy}, sortOrder: ${sortOrder}`,
    );

    // Use query builder to enable searching across issue title and category name
    const queryBuilder = this.issueRepository
      .createQueryBuilder("issue")
      .leftJoinAndSelect("issue.category", "category")
      .where("issue.isDeleted = :isDeleted", { isDeleted: false });

    // Add search condition if provided - search in both title and category name
    if (searchParam?.trim()) {
      this.logger.debug(
        `Adding search conditions for: "${searchParam.trim()}" on title and category name`,
      );
      queryBuilder.andWhere(
        "(issue.title ILIKE :searchParam OR category.name ILIKE :searchParam)",
        { searchParam: `%${searchParam.trim()}%` },
      );
      this.logger.debug(`
        Search conditions applied to title and category.name fields`);
    } else {
      this.logger.debug(
        "No search parameter provided, using base conditions only",
      );
    }

    // Apply sorting
    if (sortBy === "category") {
      queryBuilder.orderBy("category.name", sortOrder);
    } else {
      const allowedSortColumns = [
        "id",
        "title",
        "status",
        "createdAt",
        "updatedAt",
      ];
      if (allowedSortColumns.includes(sortBy)) {
        queryBuilder.orderBy(`issue.${sortBy}`, sortOrder);
      } else {
        // Handle invalid sortBy, e.g., by logging a warning and using a default
        this.logger.warn(`
          Invalid sortBy parameter: ${sortBy}. Defaulting to 'createdAt'.`);
        queryBuilder.orderBy("issue.createdAt", "DESC");
      }
    }

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    this.logger.debug(
      `Executing findAndCount with skip: ${skip}, take: ${limit}`,
    );

    const [issues, total] = await queryBuilder.getManyAndCount();
    this.logger.debug(
      `Query completed. Found ${issues.length} issues out of ${total} total`,
    );

    return [issues, total];
  }
}
