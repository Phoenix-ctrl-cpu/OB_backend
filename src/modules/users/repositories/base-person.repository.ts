import {
  DeepPartial,
  FindOneOptions,
  FindOptionsWhere,
  Repository,
  SelectQueryBuilder,
} from "typeorm";
import { BasePersonEntity } from "@userEntities/base-person.entity";
import { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity";

export interface PaginatedResult<T> {
  data: T[];
  total: number;
}

export interface BasePersonQueryOptions {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
  searchParam?: string;
  createdFrom?: string;
  createdTo?: string;
}

/**
 * Base repository class with common methods for Person entities (Student, Parent)
 * Extend this class to avoid duplication of common repository methods
 */
export abstract class BasePersonRepository<T extends BasePersonEntity> {
  protected abstract repository: Repository<T>;
  protected abstract entityAlias: string;

  async create(data: Partial<T>): Promise<T> {
    const entity = this.repository.create(data as DeepPartial<T>);
    return this.repository.save(entity);
  }

  async findById(id: string): Promise<T | null> {
    return this.repository.findOne({
      where: {
        id: id as FindOptionsWhere<T>["id"],
        isDeleted: false as FindOptionsWhere<T>["isDeleted"],
      },
    } as FindOneOptions<T>);
  }

  async findByEmail(email: string): Promise<T | null> {
    return this.repository.findOne({
      where: {
        email: email.toLowerCase() as FindOptionsWhere<T>["email"],
        isDeleted: false as FindOptionsWhere<T>["isDeleted"],
      },
    } as FindOneOptions<T>);
  }

  async update(id: string, data: Partial<T>): Promise<T> {
    await this.repository.update(id, data as QueryDeepPartialEntity<T>);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async softDelete(id: string): Promise<void> {
    const updateData: Partial<BasePersonEntity> = { isDeleted: true };
    await this.repository.update(id, updateData as QueryDeepPartialEntity<T>);
  }

  async count(): Promise<number> {
    return this.repository.count();
  }

  /**
   * Applies search filter to the query builder
   * Searches in firstName, lastName, and email fields
   */
  protected applySearchFilter(
    queryBuilder: SelectQueryBuilder<T>,
    searchParam?: string,
  ): void {
    if (!searchParam) {
      return;
    }

    const alias = this.entityAlias;
    const nameParts = searchParam.split(" ").filter((part) => part.length > 0);
    if (nameParts.length > 1) {
      queryBuilder.andWhere(
        `(
          CONCAT(${alias}.firstName, ' ', ${alias}.lastName) ILIKE :searchParam
          OR (${alias}.firstName ILIKE :part1 AND ${alias}.lastName ILIKE :part2)
          OR ${alias}.email ILIKE :searchParam
        )`,
        {
          searchParam: `%${searchParam}%`,
          part1: `%${nameParts[0]}%`,
          part2: `%${nameParts.at(-1)}%`,
        },
      );
    } else {
      queryBuilder.andWhere(
        `(${alias}.firstName ILIKE :searchParam OR ${alias}.lastName ILIKE :searchParam OR ${alias}.email ILIKE :searchParam)`,
        { searchParam: `%${searchParam}%` },
      );
    }
  }

  /**
   * Applies date filter to the query builder
   */
  protected applyDateFilter(
    queryBuilder: SelectQueryBuilder<T>,
    createdFrom?: string,
    createdTo?: string,
  ): void {
    if (createdFrom && createdTo) {
      const alias = this.entityAlias;
      queryBuilder.andWhere(
        `${alias}.createdAt BETWEEN :createdFrom AND :createdTo`,
        { createdFrom, createdTo },
      );
    }
  }

  /**
   * Applies pagination to the query builder
   */
  protected applyPagination(
    queryBuilder: SelectQueryBuilder<T>,
    page: number,
    limit: number,
  ): void {
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);
  }

  /**
   * Global search method for person entities
   * Searches by firstName, lastName, full name (firstName + lastName), or email
   * For multi-word searches: Uses EXACT matching for firstName and lastName
   * Also searches in email field with the full search string
   */
  async globalSearch(searchQuery: string): Promise<T[]> {
    if (!searchQuery || searchQuery.trim() === "") {
      return [];
    }

    const trimmedQuery = searchQuery.trim();
    const queryBuilder = this.repository
      .createQueryBuilder(this.entityAlias)
      .where(`${this.entityAlias}.isDeleted = :isDeleted`, {
        isDeleted: false,
      });

    // Check if search query contains multiple words (potential full name search)
    const words = trimmedQuery.split(/\s+/).filter((word) => word.length > 0);

    if (words.length >= 2) {
      // Multi-word search with EXACT matching for firstName and lastName
      // Search in:
      // 1. EXACT firstName match with first word AND EXACT lastName match with last word
      // 2. EXACT firstName match with last word AND EXACT lastName match with first word (reverse)
      // 3. Full name concatenation (partial match for flexibility)
      // 4. Full search string in email (partial match)
      queryBuilder.andWhere(
        `(
          (LOWER(${this.entityAlias}.firstName) = LOWER(:firstWord))
          AND (LOWER(${this.entityAlias}.lastName) = LOWER(:lastWord))
         
          OR ${this.entityAlias}.email ILIKE :email
        )`,
        {
          firstWord: words[0],
          lastWord: words.at(-1),
          fullName: `%${trimmedQuery}%`,
          email: `%${trimmedQuery}%`,
        },
      );
    } else {
      // Single word search: search in firstName, lastName, or email
      queryBuilder.andWhere(
        `(
          ${this.entityAlias}.firstName ILIKE :searchQuery
          OR ${this.entityAlias}.lastName ILIKE :searchQuery
          OR ${this.entityAlias}.email ILIKE :searchQuery
        )`,
        { searchQuery: `%${trimmedQuery}%` },
      );
    }

    return queryBuilder.getMany();
  }
}
