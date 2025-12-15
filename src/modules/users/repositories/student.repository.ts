import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Student } from "@userEntities/student.entity";
import { Gender } from "@common/enums/user.enums";
import { StudentStatus } from "@common/enums/student.enum";
import { StudentsWithParentsQueryDto } from "../dto/student-parent.dto";
import {
  BasePersonRepository,
  PaginatedResult,
  BasePersonQueryOptions,
} from "./base-person.repository";
import { PaginationConfig } from "@common/config/pagination.config";

export interface StudentQueryOptions extends BasePersonQueryOptions {
  status?: StudentStatus;
  gender?: Gender;
  grade?: string;
  school?: string;
  city?: string;
  state?: string;
}

@Injectable()
export class StudentRepository extends BasePersonRepository<Student> {
  protected readonly entityAlias = "student";

  constructor(
    @InjectRepository(Student)
    protected readonly repository: Repository<Student>,
  ) {
    super();
  }

  async findById(id: string): Promise<Student | null> {
    return this.repository
      .createQueryBuilder("student")
      .where("student.id = :id", { id })
      .leftJoinAndSelect("student.studentParents", "studentParents")
      .leftJoinAndSelect("studentParents.parent", "parent")
      .leftJoinAndSelect("student.subjects", "subjects")
      .leftJoinAndSelect("subjects.subject", "subject")
      .leftJoinAndSelect("student.issues", "issues")
      .leftJoinAndSelect("issues.issue", "issue")
      .leftJoinAndSelect("student.assignments", "assignments")
      .leftJoinAndSelect("assignments.assignment", "assignment")
      .addOrderBy("studentParents.createdAt", "ASC")
      .getOne();
  }

  async findByIdWithParents(id: string): Promise<Student | null> {
    return this.repository
      .createQueryBuilder("student")
      .where("student.id = :id", { id })
      .leftJoinAndSelect("student.studentParents", "studentParents")
      .leftJoinAndSelect("studentParents.parent", "parent")
      .addOrderBy("studentParents.createdAt", "ASC")
      .getOne();
  }

  async findPaginated(
    options: StudentQueryOptions,
  ): Promise<PaginatedResult<Student>> {
    const {
      page,
      limit,
      sortBy,
      sortOrder,
      searchParam,
      status,
      createdFrom,
      createdTo,
    } = options;

    const queryBuilder = this.repository
      .createQueryBuilder(this.entityAlias)
      .distinct(true)
      .leftJoinAndSelect(`${this.entityAlias}.studentParents`, "studentParents")
      .leftJoin("studentParents.parent", "parent")
      .addSelect([
        "studentParents.id",
        "parent.id",
        "parent.firstName",
        "parent.lastName",
      ]);

    // Apply filters
    if (status) {
      queryBuilder.andWhere(`${this.entityAlias}.status = :status`, { status });
    }

    this.applyDateFilter(queryBuilder, createdFrom, createdTo);
    this.applySearchFilter(queryBuilder, searchParam);

    // Apply sorting
    queryBuilder.orderBy(`${this.entityAlias}.${sortBy}`, sortOrder);
    // Order studentParents by order (if available) or createdAt (order they were linked to student)
    queryBuilder.addOrderBy("studentParents.createdAt", "ASC");

    // Apply pagination
    this.applyPagination(queryBuilder, page, limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total };
  }

  async findStudentsWithParentsPaginated(
    options: StudentsWithParentsQueryDto,
  ): Promise<{ data: Student[]; total: number }> {
    const {
      page = 1,
      limit = PaginationConfig.DEFAULT_LIMIT,
      sortBy = "createdAt",
      sortOrder = "DESC",
      searchParam,
      createdFrom,
      createdTo,
    } = options;

    const queryBuilder = this.repository
      .createQueryBuilder(this.entityAlias)
      .leftJoinAndSelect(`${this.entityAlias}.studentParents`, "studentParents")
      .leftJoinAndSelect("studentParents.parent", "parent")
      .where(`${this.entityAlias}.isDeleted = :isDeleted`, {
        isDeleted: false,
      });

    this.applySearchFilter(queryBuilder, searchParam);
    this.applyDateFilter(queryBuilder, createdFrom, createdTo);

    // Apply sorting
    const validSortFields = [
      "createdAt",
      "updatedAt",
      "firstName",
      "lastName",
      "email",
    ];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "createdAt";
    queryBuilder.orderBy(`${this.entityAlias}.${sortField}`, sortOrder);
    // Order studentParents by order (if available) or createdAt (order they were linked to student)
    queryBuilder.addOrderBy("studentParents.createdAt", "ASC");

    // Apply pagination
    this.applyPagination(queryBuilder, page, limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }
}
