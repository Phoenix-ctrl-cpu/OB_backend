import { Injectable } from "@nestjs/common";
import { Repository, ILike, FindManyOptions } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { Issue } from "@issueEntities/issue.entity";

@Injectable()
export class IssueRepository {
  protected readonly logger = CustomLogger.create(IssueRepository.name);
  constructor(
    @InjectRepository(Issue)
    private readonly issueRepository: Repository<Issue>,
  ) {}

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
    this.logger.debug(
      `Issue lookup result: ${issue ? `Found - ${issue.title}` : "Not found"}`,
    );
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
    page: number,
    limit: number,
    sortBy: string,
    sortOrder: "ASC" | "DESC",
    searchParam?: string,
  ): Promise<[Issue[], number]> {
    this.logger.debug(
      `Starting paginated issue query with params: ${JSON.stringify({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam: searchParam || "none",
      })}`,
    );

    const skip = (page - 1) * limit;
    const order = {};
    order[sortBy] = sortOrder;

    this.logger.debug(
      `Calculated skip: ${skip}, order: ${JSON.stringify(order)}`,
    );

    // Build where clause with search parameter
    const baseConditions = {
      isDeleted: false,
    };
    this.logger.debug(`Base conditions: ${JSON.stringify(baseConditions)}`);

    let whereConditions: FindManyOptions<Issue>["where"] = baseConditions;

    // Add search condition if provided - search in title field
    if (searchParam && searchParam.trim()) {
      this.logger.debug(
        `Adding search conditions for: "${searchParam.trim()}"`,
      );
      whereConditions = {
        ...baseConditions,
        title: ILike(`%${searchParam.trim()}%`),
      };
      this.logger.debug(`Search conditions applied to title field`);
    } else {
      this.logger.debug(
        "No search parameter provided, using base conditions only",
      );
    }

    const findOptions: FindManyOptions<Issue> = {
      skip,
      take: limit,
      order,
      where: whereConditions,
    };

    this.logger.debug(
      `Executing findAndCount with options: ${JSON.stringify({
        skip: findOptions.skip,
        take: findOptions.take,
        order: findOptions.order,
      })}`,
    );

    const result = await this.issueRepository.findAndCount(findOptions);
    this.logger.debug(
      `Query completed. Found ${result[0].length} issues out of ${result[1]} total`,
    );

    return result;
  }
}
