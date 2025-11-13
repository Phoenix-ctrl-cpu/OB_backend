import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DeleteResult, In } from "typeorm";
import { StudentParent } from "@userEntities/student-parent.entity";
import {
  StudentParentQueryDto,
  ParentsByStudentQueryDto,
  StudentsByParentQueryDto,
} from "../dto/student-parent.dto";

@Injectable()
export class StudentParentRepository {
  constructor(
    @InjectRepository(StudentParent)
    private readonly studentParentRepository: Repository<StudentParent>,
  ) {}

  async findByStudentId(studentId: string): Promise<StudentParent[]> {
    return this.studentParentRepository.find({
      where: { studentId },
      relations: ["parent", "student"],
    });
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
      limit = 10,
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
      const nameParts = studentSearch
        .split(" ")
        .filter((part) => part.length > 0);
      if (nameParts.length > 1) {
        queryBuilder.andWhere(
          "(student.firstName ILIKE :part1 AND student.lastName ILIKE :part2 OR student.firstName ILIKE :part2 AND student.lastName ILIKE :part1 OR student.firstName ILIKE :studentSearch OR student.lastName ILIKE :studentSearch OR student.email ILIKE :studentSearch)",
          {
            studentSearch: `%${studentSearch}%`,
            part1: `%${nameParts[0]}%`,
            // part2: `%${nameParts[1]}%`,
            part2: `%${nameParts[nameParts.length - 1]}%`,
          },
        );
      } else {
        queryBuilder.andWhere(
          "(student.firstName ILIKE :studentSearch OR student.lastName ILIKE :studentSearch OR student.email ILIKE :studentSearch)",
          { studentSearch: `%${studentSearch}%` },
        );
      }
    }

    // Apply parent-specific search
    if (parentSearch) {
      const nameParts = parentSearch
        .split(" ")
        .filter((part) => part.length > 0);
      if (nameParts.length > 1) {
        queryBuilder.andWhere(
          "(parent.firstName ILIKE :part1 AND parent.lastName ILIKE :part2 OR parent.firstName ILIKE :part2 AND parent.lastName ILIKE :part1 OR parent.firstName ILIKE :parentSearch OR parent.lastName ILIKE :parentSearch OR parent.email ILIKE :parentSearch)",
          {
            parentSearch: `%${parentSearch}%`,
            part1: `%${nameParts[0]}%`,
            // part2: `%${nameParts[1]}%`,
            part2: `%${nameParts[nameParts.length - 1]}%`,
          },
        );
      } else {
        queryBuilder.andWhere(
          "(parent.firstName ILIKE :parentSearch OR parent.lastName ILIKE :parentSearch OR parent.email ILIKE :parentSearch)",
          { parentSearch: `%${parentSearch}%` },
        );
      }
    }

    // Apply date filters
    if (createdFrom && createdTo) {
      queryBuilder.andWhere(
        "studentParent.createdAt BETWEEN :createdFrom AND :createdTo",
        { createdFrom, createdTo },
      );
    }

    // Apply sorting
    const validSortFields = [
      "createdAt",
      "updatedAt",
      "student.firstName",
      "student.lastName",
      "parent.firstName",
      "parent.lastName",
    ];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "createdAt";
    queryBuilder.orderBy(`studentParent.${sortField}`, sortOrder);

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async findParentsByStudentPaginated(
    studentId: string,
    options: ParentsByStudentQueryDto,
  ): Promise<{ data: StudentParent[]; total: number }> {
    const {
      page = 1,
      limit = 10,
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

    // Apply date filters
    if (createdFrom && createdTo) {
      queryBuilder.andWhere(
        "parent.createdAt BETWEEN :createdFrom AND :createdTo",
        { createdFrom, createdTo },
      );
    }

    // Apply sorting
    const validSortFields = [
      "createdAt",
      "updatedAt",
      "parent.firstName",
      "parent.lastName",
    ];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "createdAt";
    queryBuilder.orderBy(`studentParent.${sortField}`, sortOrder);

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async findStudentsByParentPaginated(
    parentId: string,
    options: StudentsByParentQueryDto,
  ): Promise<{ data: StudentParent[]; total: number }> {
    const {
      page = 1,
      limit = 10,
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
      const nameParts = searchParam
        .split(" ")
        .filter((part) => part.length > 0);
      if (nameParts.length > 1) {
        queryBuilder.andWhere(
          "(student.firstName ILIKE :part1 AND student.lastName ILIKE :part2 OR student.firstName ILIKE :part2 AND student.lastName ILIKE :part1 OR student.firstName ILIKE :searchParam OR student.lastName ILIKE :searchParam OR student.email ILIKE :searchParam)",
          {
            searchParam: `%${searchParam}%`,
            part1: `%${nameParts[0]}%`,
            // part2: `%${nameParts[1]}%`,
            part2: `%${nameParts[nameParts.length - 1]}%`,
          },
        );
      } else {
        queryBuilder.andWhere(
          "(student.firstName ILIKE :searchParam OR student.lastName ILIKE :searchParam OR student.email ILIKE :searchParam)",
          { searchParam: `%${searchParam}%` },
        );
      }
    }

    // Apply date filters
    if (createdFrom && createdTo) {
      queryBuilder.andWhere(
        "student.createdAt BETWEEN :createdFrom AND :createdTo",
        { createdFrom, createdTo },
      );
    }

    // Apply sorting
    const validSortFields = [
      "createdAt",
      "updatedAt",
      "student.firstName",
      "student.lastName",
    ];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "createdAt";
    queryBuilder.orderBy(`studentParent.${sortField}`, sortOrder);

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }
}
