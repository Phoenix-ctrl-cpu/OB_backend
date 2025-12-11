import { Repository, ILike, FindManyOptions, FindOptionsOrder } from "typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { PaginationConfig } from "@common/config/pagination.config";

/**
 * Base repository with common pagination logic
 * Eliminates code duplication across repositories
 */
export abstract class BasePaginatedRepository<T> {
  protected abstract logger: CustomLogger;
  protected abstract repository: Repository<T>;
  protected abstract entityName: string;
  protected abstract searchField: keyof T;

  /**
   * Common pagination logic with search capability
   * @param page Page number (1-based)
   * @param limit Number of items per page
   * @param sortBy Field to sort by
   * @param sortOrder Sort order (ASC or DESC)
   * @param searchParam Optional search parameter
   * @returns Tuple of [items, total count]
   */
  protected async baseFindAndCountPaginated(
    page: number,
    limit: number,
    sortBy: string,
    sortOrder: "ASC" | "DESC",
    searchParam?: string,
  ): Promise<[T[], number]> {
    this.logger.debug(
      `Starting paginated ${this.entityName} query with params: ${JSON.stringify(
        {
          page,
          limit,
          sortBy,
          sortOrder,
          searchParam: searchParam || "none",
        },
      )}`,
    );

    const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
    const safeLimit: number =
      Number.isFinite(limit) && limit > 0
        ? Math.min(Math.floor(limit), PaginationConfig.MAX_LIMIT)
        : PaginationConfig.DEFAULT_LIMIT;
    const skip: number = (safePage - 1) * safeLimit;

    const order: Record<string, "ASC" | "DESC"> = {};
    order[String(sortBy)] = sortOrder;

    this.logger.debug(
      `Calculated skip: ${skip}, order: ${JSON.stringify(order)}`,
    );

    // Build where clause with search parameter
    const baseConditions: Record<string, unknown> = {
      isDeleted: false,
    };
    this.logger.debug(`Base conditions: ${JSON.stringify(baseConditions)}`);

    let whereConditions: FindManyOptions<T>["where"] =
      baseConditions as FindManyOptions<T>["where"];

    // Add search condition if provided
    if (searchParam?.trim()) {
      this.logger.debug(
        `Adding search conditions for: "${searchParam.trim()}"`,
      );
      whereConditions = {
        ...baseConditions,
        [this.searchField]: ILike(`%${searchParam.trim()}%`),
      } as FindManyOptions<T>["where"];
      this.logger.debug(
        `Search conditions applied to ${String(this.searchField)} field`,
      );
    } else {
      this.logger.debug(
        "No search parameter provided, using base conditions only",
      );
    }

    const findOptions: FindManyOptions<T> = {
      skip,
      take: limit,
      order: order as FindOptionsOrder<T>,
      where: whereConditions,
    };

    this.logger.debug(
      `Executing findAndCount with options: ${JSON.stringify({
        skip: findOptions.skip,
        take: findOptions.take,
        order: findOptions.order,
      })}`,
    );

    const result = await this.repository.findAndCount(findOptions);
    this.logger.debug(
      `Query completed. Found ${result[0].length} ${this.entityName}s out of ${result[1]} total`,
    );

    return result;
  }
}
