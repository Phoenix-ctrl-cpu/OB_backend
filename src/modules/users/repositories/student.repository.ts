import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Student } from "@userEntities/student.entity";
import { Gender } from "@common/enums/user.enums";
import { StudentStatus } from "@common/enums/student.enum";
import { StudentsWithParentsQueryDto } from "../dto/student-parent.dto";

export interface StudentQueryOptions {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
  searchParam?: string;
  status?: StudentStatus;
  gender?: Gender;
  grade?: number;
  school?: string;
  city?: string;
  state?: string;
  createdFrom?: string;
  createdTo?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
}

@Injectable()
export class StudentRepository {
  constructor(
    @InjectRepository(Student)
    private readonly studentRepository: Repository<Student>,
  ) {}

  async create(data: Partial<Student>): Promise<Student> {
    const student = this.studentRepository.create(data);
    return this.studentRepository.save(student);
  }

  async findById(id: string): Promise<Student | null> {
    return this.studentRepository.findOne({
      where: { id },
      relations: [
        "studentParents",
        "studentParents.parent",
        "subjects",
        "subjects.subject",
        "issues",
        "issues.issue",
      ],
    });
  }

  async findByEmail(email: string): Promise<Student | null> {
    return this.studentRepository.findOne({
      where: { email: email.toLowerCase() },
    });
  }

  async findByIdWithParents(id: string): Promise<Student | null> {
    return this.studentRepository.findOne({
      where: { id },
      relations: ["studentParents", "studentParents.parent"],
    });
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

    const queryBuilder = this.studentRepository
      .createQueryBuilder("student")
      .distinct(true)
      .leftJoinAndSelect("student.studentParents", "studentParents")
      .leftJoin("studentParents.parent", "parent")
      .addSelect([
        "studentParents.id",
        "parent.id",
        "parent.firstName",
        "parent.lastName",
      ]);

    // Apply filters
    if (status) {
      queryBuilder.andWhere("student.status = :status", { status });
    }

    if (createdFrom && createdTo) {
      queryBuilder.andWhere(
        "student.createdAt BETWEEN :createdFrom AND :createdTo",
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

    // Apply sorting
    queryBuilder.orderBy(`student.${sortBy}`, sortOrder);

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total };
  }

  async update(id: string, data: Partial<Student>): Promise<Student> {
    await this.studentRepository.update(id, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.studentRepository.delete(id);
  }

  async softDelete(id: string): Promise<void> {
    await this.studentRepository.update(id, { isDeleted: true });
  }

  async count(): Promise<number> {
    return this.studentRepository.count();
  }

  async findStudentsWithParentsPaginated(
    options: StudentsWithParentsQueryDto,
  ): Promise<{ data: Student[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "DESC",
      searchParam,
      createdFrom,
      createdTo,
    } = options;

    const queryBuilder = this.studentRepository
      .createQueryBuilder("student")
      .leftJoinAndSelect("student.studentParents", "studentParents")
      .leftJoinAndSelect("studentParents.parent", "parent")
      .where("student.isDeleted = :isDeleted", { isDeleted: false });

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
      "firstName",
      "lastName",
      "email",
    ];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "createdAt";
    queryBuilder.orderBy(`student.${sortField}`, sortOrder);

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }
}
