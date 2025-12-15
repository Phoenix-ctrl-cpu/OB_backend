import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DeleteResult, In, SelectQueryBuilder } from "typeorm";
import { StudentParent } from "@userEntities/student-parent.entity";
import {
  StudentParentQueryDto,
  ParentsByStudentQueryDto,
  StudentsByParentQueryDto,
} from "../dto/student-parent.dto";
import { PaginationConfig } from "@common/config/pagination.config";

@Injectable()
export class StudentParentRepository {
  constructor(
    @InjectRepository(StudentParent)
    private readonly studentParentRepository: Repository<StudentParent>,
  ) {}

  async findByStudentId(studentId: string): Promise<StudentParent[]> {
    return this.studentParentRepository
      .createQueryBuilder("sp")
      .where("sp.studentId = :studentId", { studentId })
      .leftJoinAndSelect("sp.parent", "parent")
      .leftJoinAndSelect("sp.student", "student")
      .addOrderBy("sp.createdAt", "ASC")
      .getMany();
  }

  async findByStudentIds(studentIds: string[]): Promise<StudentParent[]> {
    if (!studentIds || studentIds.length === 0) {
      return [];
    }
    return this.studentParentRepository.find({
      where: { studentId: In(studentIds) },
      relations: ["parent", "student"],
    });
  }

  async findByParentId(parentId: string): Promise<StudentParent[]> {
    return this.studentParentRepository.find({
      where: { parentId },
      relations: ["parent", "student"],
    });
  }

  async findByStudentAndParent(
    studentId: string,
    parentId: string,
  ): Promise<StudentParent | null> {
    return this.studentParentRepository.findOne({
      where: { studentId, parentId },
      relations: ["parent", "student"],
    });
  }

  async createStudentParent(
    data: Partial<StudentParent>,
  ): Promise<StudentParent> {
    const studentParent = this.studentParentRepository.create(data);
    return this.studentParentRepository.save(studentParent);
  }

  async deleteStudentParent(id: string): Promise<void> {
    await this.studentParentRepository.delete(id);
  }

  async bulkDeleteStudentParents(ids: string[]): Promise<number> {
    if (ids.length === 0) {
      return 0;
    }
    const result: DeleteResult = await this.studentParentRepository
      .createQueryBuilder()
      .delete()
      .from(StudentParent)
      .whereInIds(ids)
      .execute();
    return result.affected ?? 0;
  }

  /**
   * Delete all student-parent relationships for a specific student
   * @param studentId - The student ID
   * @returns Number of deleted relationships
   */
  async bulkDeleteByStudentId(studentId: string): Promise<number> {
    const result: DeleteResult = await this.studentParentRepository
      .createQueryBuilder()
      .delete()
      .from(StudentParent)
      .where("studentId = :studentId", { studentId })
      .execute();
    return result.affected ?? 0;
  }

  /**
   * Find existing relationships for a student and multiple parent IDs using IN clause
   * @param studentId - The student ID
   * @param parentIds - Array of parent IDs to check
   * @returns Array of existing StudentParent relationships
   */
  async findExistingRelationships(
    studentId: string,
    parentIds: string[],
  ): Promise<StudentParent[]> {
    if (parentIds.length === 0) {
      return [];
    }
    return this.studentParentRepository
      .createQueryBuilder("studentParent")
      .where("studentParent.studentId = :studentId", { studentId })
      .andWhere("studentParent.parentId IN (:...parentIds)", { parentIds })
      .getMany();
  }

  /**
   * Bulk create student-parent relationships
   * Sets order based on array index to preserve linking sequence
   * @param relationships - Array of partial StudentParent data
   * @returns Array of created StudentParent entities
   */
  async bulkCreateStudentParents(
    relationships: Partial<StudentParent>[],
  ): Promise<StudentParent[]> {
    if (relationships.length === 0) {
      return [];
    }
    const studentParents = this.studentParentRepository.create(relationships);
    return this.studentParentRepository.save(studentParents);
  }

  /**
   * Find student-parent relationships by their IDs with relations loaded
   * @param ids - Array of relationship IDs
   * @returns Array of StudentParent entities with parent and student relations
   */
  async findByIdsWithRelations(ids: string[]): Promise<StudentParent[]> {
    if (ids.length === 0) {
      return [];
    }
    return this.studentParentRepository
      .createQueryBuilder("studentParent")
      .leftJoinAndSelect("studentParent.parent", "parent")
      .leftJoinAndSelect("studentParent.student", "student")
      .where("studentParent.id IN (:...ids)", { ids })
      .getMany();
  }

  async findAll(): Promise<{ data: StudentParent[]; total: number }> {
    const [data, total] = await this.studentParentRepository.findAndCount({
      relations: ["parent", "student"],
    });
    return { data, total };
  }

  async findPaginated(
    options: StudentParentQueryDto,
  ): Promise<{ data: StudentParent[]; total: number }> {
    const {
      page = 1,
      limit = PaginationConfig.DEFAULT_LIMIT,
      sortBy = "createdAt",
      sortOrder = "DESC",
      searchParam,
      createdFrom,
      createdTo,
      studentSearch,
      parentSearch,
    } = options;

    const queryBuilder = this.studentParentRepository
      .createQueryBuilder("studentParent")
      .leftJoinAndSelect("studentParent.student", "student")
      .leftJoinAndSelect("studentParent.parent", "parent");

    // Apply search parameter
    if (searchParam) {
      queryBuilder.andWhere(
        "(student.firstName ILIKE :searchParam OR student.lastName ILIKE :searchParam OR student.email ILIKE :searchParam OR parent.firstName ILIKE :searchParam OR parent.lastName ILIKE :searchParam OR parent.email ILIKE :searchParam)",
        { searchParam: `%${searchParam}%` },
      );
    }

    // Apply student-specific search
    if (studentSearch) {
      this.applyNameSearchFilter(queryBuilder, studentSearch, "student");
    }

    // Apply parent-specific search
    if (parentSearch) {
      this.applyNameSearchFilter(queryBuilder, parentSearch, "parent");
    }

    this.applyDateFilter(queryBuilder, createdFrom, createdTo, "studentParent");
    this.applySorting(queryBuilder, sortBy, sortOrder, [
      "createdAt",
      "updatedAt",
      "student.firstName",
      "student.lastName",
      "parent.firstName",
      "parent.lastName",
    ]);
    this.applyPagination(queryBuilder, page, limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async findParentsByStudentPaginated(
    studentId: string,
    options: ParentsByStudentQueryDto,
  ): Promise<{ data: StudentParent[]; total: number }> {
    const {
      page = 1,
      limit = PaginationConfig.DEFAULT_LIMIT,
      sortBy = "createdAt",
      sortOrder = "DESC",
      searchParam,
      createdFrom,
      createdTo,
    } = options;

    const queryBuilder = this.studentParentRepository
      .createQueryBuilder("studentParent")
      .leftJoinAndSelect("studentParent.student", "student")
      .leftJoinAndSelect("studentParent.parent", "parent")
      .where("studentParent.studentId = :studentId", { studentId });

    // Apply search parameter
    if (searchParam) {
      this.applyNameSearchFilter(queryBuilder, searchParam, "parent");
    }

    this.applyDateFilter(queryBuilder, createdFrom, createdTo, "parent");
    this.applySorting(queryBuilder, sortBy, sortOrder, [
      "createdAt",
      "updatedAt",
      "parent.firstName",
      "parent.lastName",
    ]);
    this.applyPagination(queryBuilder, page, limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async findStudentsByParentPaginated(
    parentId: string,
    options: StudentsByParentQueryDto,
  ): Promise<{ data: StudentParent[]; total: number }> {
    const {
      page = 1,
      limit = PaginationConfig.DEFAULT_LIMIT,
      sortBy = "createdAt",
      sortOrder = "DESC",
      searchParam,
      createdFrom,
      createdTo,
    } = options;

    const queryBuilder = this.studentParentRepository
      .createQueryBuilder("studentParent")
      .leftJoinAndSelect("studentParent.student", "student")
      .leftJoinAndSelect("studentParent.parent", "parent")
      .where("studentParent.parentId = :parentId", { parentId });

    // Apply search parameter
    if (searchParam) {
      this.applyNameSearchFilter(queryBuilder, searchParam, "student");
    }

    this.applyDateFilter(queryBuilder, createdFrom, createdTo, "student");
    this.applySorting(queryBuilder, sortBy, sortOrder, [
      "createdAt",
      "updatedAt",
      "student.firstName",
      "student.lastName",
    ]);
    this.applyPagination(queryBuilder, page, limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  /**
   * Applies name search filter to the query builder
   */
  private applyNameSearchFilter(
    queryBuilder: SelectQueryBuilder<StudentParent>,
    searchParam: string,
    entityPrefix: "student" | "parent",
  ): void {
    const nameParts = searchParam.split(" ").filter((part) => part.length > 0);
    const paramName = `${entityPrefix}Search`;
    const searchValue = `%${searchParam}%`;

    if (nameParts.length > 1) {
      queryBuilder.andWhere(
        `(${entityPrefix}.firstName ILIKE :part1 AND ${entityPrefix}.lastName ILIKE :part2 OR ${entityPrefix}.firstName ILIKE :part2 AND ${entityPrefix}.lastName ILIKE :part1 OR ${entityPrefix}.firstName ILIKE :${paramName} OR ${entityPrefix}.lastName ILIKE :${paramName} OR ${entityPrefix}.email ILIKE :${paramName})`,
        {
          [paramName]: searchValue,
          part1: `%${nameParts[0]}%`,
          part2: `%${nameParts.at(-1)}%`,
        },
      );
    } else {
      queryBuilder.andWhere(
        `(${entityPrefix}.firstName ILIKE :${paramName} OR ${entityPrefix}.lastName ILIKE :${paramName} OR ${entityPrefix}.email ILIKE :${paramName})`,
        { [paramName]: searchValue },
      );
    }
  }

  /**
   * Applies date filter to the query builder
   */
  private applyDateFilter(
    queryBuilder: SelectQueryBuilder<StudentParent>,
    createdFrom?: string,
    createdTo?: string,
    entityPrefix: string = "studentParent",
  ): void {
    if (createdFrom && createdTo) {
      queryBuilder.andWhere(
        `${entityPrefix}.createdAt BETWEEN :createdFrom AND :createdTo`,
        { createdFrom, createdTo },
      );
    }
  }

  /**
   * Applies sorting to the query builder
   */
  private applySorting(
    queryBuilder: SelectQueryBuilder<StudentParent>,
    sortBy: string,
    sortOrder: "ASC" | "DESC",
    validSortFields: string[],
  ): void {
    const sortField = validSortFields.includes(sortBy) ? sortBy : "createdAt";
    queryBuilder.orderBy(`studentParent.${sortField}`, sortOrder);
  }

  /**
   * Applies pagination to the query builder
   */
  private applyPagination(
    queryBuilder: SelectQueryBuilder<StudentParent>,
    page: number,
    limit: number,
  ): void {
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);
  }
}
