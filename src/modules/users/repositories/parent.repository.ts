import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Parent } from "@userEntities/parent.entity";
import { UserStatus, Gender } from "@common/enums/user.enums";
import {
  BasePersonRepository,
  PaginatedResult,
  BasePersonQueryOptions,
} from "./base-person.repository";

export interface ParentQueryOptions extends BasePersonQueryOptions {
  status?: UserStatus;
  gender?: Gender;
  occupation?: string;
  relationshipToStudent?: string;
  isPrimaryContact?: boolean;
  city?: string;
  state?: string;
  major?: string;
}

@Injectable()
export class ParentRepository extends BasePersonRepository<Parent> {
  protected readonly entityAlias = "parent";

  constructor(
    @InjectRepository(Parent)
    protected readonly repository: Repository<Parent>,
  ) {
    super();
  }

  async findByParentId(parentId: string): Promise<Parent | null> {
    return this.findById(parentId);
  }

  async findByIdWithStudents(id: string): Promise<Parent | null> {
    return this.repository.findOne({
      where: { id },
      relations: ["studentParents", "studentParents.student"],
    });
  }

  async findPaginated(
    options: ParentQueryOptions,
  ): Promise<PaginatedResult<Parent>> {
    const {
      page,
      limit,
      sortBy,
      sortOrder,
      searchParam,
      createdFrom,
      createdTo,
    } = options;

    const queryBuilder = this.repository.createQueryBuilder(this.entityAlias);

    this.applyDateFilter(queryBuilder, createdFrom, createdTo);
    this.applySearchFilter(queryBuilder, searchParam);
    queryBuilder.orderBy(`${this.entityAlias}.${sortBy}`, sortOrder);
    this.applyPagination(queryBuilder, page, limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total };
  }

  /**
   * Find multiple parents by their IDs using IN clause
   * @param ids - Array of parent IDs to fetch
   * @returns Array of Parent entities
   */
  async findByIds(ids: string[]): Promise<Parent[]> {
    if (ids.length === 0) {
      return [];
    }
    return this.repository
      .createQueryBuilder(this.entityAlias)
      .where(`${this.entityAlias}.id IN (:...ids)`, { ids })
      .getMany();
  }
}
