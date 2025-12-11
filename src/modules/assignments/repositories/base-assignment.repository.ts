import {
  Repository,
  FindManyOptions,
  ILike,
  Between,
  MoreThanOrEqual,
  LessThanOrEqual,
  FindOptionsWhere,
  FindOptionsOrder,
} from "typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { BaseEntity } from "@common/entities/base.entity";
import { PaginationConfig } from "@common/config/pagination.config";

/**
 * Base interface for pagination DTOs with common fields
 */
export interface BaseAssignmentPaginationDto {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  searchParam?: string;
  createdFrom?: string;
  createdTo?: string;
}

/**
 * Base repository class with common methods for Assignment entities
 * Extend this class to avoid duplication of common repository methods
 */
export abstract class BaseAssignmentRepository<T extends BaseEntity> {
  protected abstract repository: Repository<T>;
  protected abstract logger: CustomLogger;

  /**
   * Applies date filters to base conditions
   */
  protected applyDateFilters(
    baseConditions: Record<string, unknown>,
    queryDto: BaseAssignmentPaginationDto,
  ): void {
    if (queryDto.createdFrom && queryDto.createdTo) {
      baseConditions.createdAt = Between(
        new Date(queryDto.createdFrom),
        new Date(queryDto.createdTo + "T23:59:59.999Z"),
      );
      this.logger.debug(
        `Added date range filter: ${queryDto.createdFrom} to ${queryDto.createdTo}`,
      );
    } else if (queryDto.createdFrom) {
      baseConditions.createdAt = MoreThanOrEqual(
        new Date(queryDto.createdFrom),
      );
      this.logger.debug(`Added date from filter: ${queryDto.createdFrom}`);
    } else if (queryDto.createdTo) {
      baseConditions.createdAt = LessThanOrEqual(
        new Date(queryDto.createdTo + "T23:59:59.999Z"),
      );
      this.logger.debug(`Added date to filter: ${queryDto.createdTo}`);
    }
  }

  /**
   * Builds where conditions with search parameter
   * Override this method in child classes to customize search fields
   */
  protected buildWhereConditions(
    baseConditions: Record<string, unknown>,
    queryDto: BaseAssignmentPaginationDto,
    searchFields: string[],
  ): FindManyOptions<T>["where"] {
    this.logger.debug(
      `Final base conditions: ${JSON.stringify(baseConditions)}`,
    );

    let whereConditions: FindOptionsWhere<T> | FindOptionsWhere<T>[] =
      baseConditions as FindOptionsWhere<T>;

    // Add search condition if provided
    if (queryDto.searchParam?.trim()) {
      this.logger.debug(
        `Adding search conditions for: "${queryDto.searchParam.trim()}"`,
      );

      // Build OR conditions for each search field
      const searchConditions = searchFields.map((field) => ({
        ...baseConditions,
        [field]: ILike(`%${queryDto.searchParam.trim()}%`),
      }));

      whereConditions =
        searchConditions.length > 1
          ? (searchConditions as FindOptionsWhere<T>[])
          : (searchConditions[0] as FindOptionsWhere<T>);

      this.logger.debug(
        `Search conditions applied: ${JSON.stringify(whereConditions)}`,
      );
    } else {
      this.logger.debug(
        "No search parameter provided, using base conditions only",
      );
    }

    return whereConditions;
  }

  /**
   * Builds find options for paginated queries
   */
  protected buildFindOptions(
    whereConditions: FindManyOptions<T>["where"],
    page: number,
    limit: number,
    order: Record<string, "ASC" | "DESC">,
    relations?: string[],
  ): FindManyOptions<T> {
    const skip = (page - 1) * limit;

    this.logger.debug(
      `Calculated skip: ${skip}, order: ${JSON.stringify(order)}`,
    );

    const findOptions: FindManyOptions<T> = {
      skip,
      take: limit,
      order: order as FindOptionsOrder<T>,
      where: whereConditions,
    };

    if (relations) {
      findOptions.relations = relations;
    }

    this.logger.debug(
      `Executing findAndCount with options: ${JSON.stringify({
        skip: findOptions.skip,
        take: findOptions.take,
        order: findOptions.order,
        relations: findOptions.relations,
      })}`,
    );

    return findOptions;
  }

  /**
   * Gets pagination defaults from query DTO
   */
  protected getPaginationDefaults(queryDto: BaseAssignmentPaginationDto) {
    return {
      page: queryDto.page || PaginationConfig.DEFAULT_PAGE,
      limit: queryDto.limit || PaginationConfig.DEFAULT_LIMIT,
      sortBy: queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY,
      sortOrder: queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER,
    };
  }
}
