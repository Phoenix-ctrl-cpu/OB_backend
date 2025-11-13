import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Parent } from "@userEntities/parent.entity";
import { UserStatus, Gender } from "@common/enums/user.enums";

export interface ParentQueryOptions {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
  searchParam?: string;
  status?: UserStatus;
  gender?: Gender;
  occupation?: string;
  relationshipToStudent?: string;
  isPrimaryContact?: boolean;
  city?: string;
  state?: string;
  major?: string;
  createdFrom?: string;
  createdTo?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
}

@Injectable()
export class ParentRepository {
  constructor(
    @InjectRepository(Parent)
    private readonly parentRepository: Repository<Parent>,
  ) {}

  async create(data: Partial<Parent>): Promise<Parent> {
    const parent = this.parentRepository.create(data);
    return this.parentRepository.save(parent);
  }

  async findById(id: string): Promise<Parent | null> {
    return this.parentRepository.findOne({
      where: { id },
    });
  }

  async findByEmail(email: string): Promise<Parent | null> {
    return this.parentRepository.findOne({
      where: { email: email.toLowerCase() },
    });
  }

  async findByParentId(parentId: string): Promise<Parent | null> {
    return this.parentRepository.findOne({
      where: { id: parentId },
    });
  }

  async findByIdWithStudents(id: string): Promise<Parent | null> {
    return this.parentRepository.findOne({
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

    const queryBuilder = this.parentRepository.createQueryBuilder("parent");

    if (createdFrom && createdTo) {
      queryBuilder.andWhere(
        "parent.createdAt BETWEEN :createdFrom AND :createdTo",
        {
          createdFrom,
          createdTo,
        },
      );
    }

    // Apply search parameter
    if (searchParam) {
      const nameParts = searchParam
        .split(" ")
        .filter((part) => part.length > 0);
      if (nameParts.length > 1) {
        queryBuilder.andWhere(
          "(parent.firstName ILIKE :part1 AND parent.lastName ILIKE :part2 OR parent.firstName ILIKE :part2 AND parent.lastName ILIKE :part1 OR parent.firstName ILIKE :searchParam OR parent.lastName ILIKE :searchParam OR parent.email ILIKE :searchParam)",
          {
            searchParam: `%${searchParam}%`,
            part1: `%${nameParts[0]}%`,
            // part2: `%${nameParts[1]}%`,
            part2: `%${nameParts[nameParts.length - 1]}%`,
          },
        );
      } else {
        queryBuilder.andWhere(
          "(parent.firstName ILIKE :searchParam OR parent.lastName ILIKE :searchParam OR parent.email ILIKE :searchParam)",
          { searchParam: `%${searchParam}%` },
        );
      }
    }

    // Apply sorting
    queryBuilder.orderBy(`parent.${sortBy}`, sortOrder);

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total };
  }

  async update(id: string, data: Partial<Parent>): Promise<Parent> {
    await this.parentRepository.update(id, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.parentRepository.delete(id);
  }

  async softDelete(id: string): Promise<void> {
    await this.parentRepository.update(id, { isDeleted: true });
  }

  async count(): Promise<number> {
    return this.parentRepository.count();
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
    return this.parentRepository
      .createQueryBuilder("parent")
      .where("parent.id IN (:...ids)", { ids })
      .getMany();
  }
}
