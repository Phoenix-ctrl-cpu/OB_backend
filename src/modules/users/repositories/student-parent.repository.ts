import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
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
      queryBuilder.andWhere(
        "(student.firstName ILIKE :studentSearch OR student.lastName ILIKE :studentSearch OR student.email ILIKE :studentSearch)",
        { studentSearch: `%${studentSearch}%` },
      );
    }

    // Apply parent-specific search
    if (parentSearch) {
      queryBuilder.andWhere(
        "(parent.firstName ILIKE :parentSearch OR parent.lastName ILIKE :parentSearch OR parent.email ILIKE :parentSearch)",
        { parentSearch: `%${parentSearch}%` },
      );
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
      queryBuilder.andWhere(
        "(parent.firstName ILIKE :searchParam OR parent.lastName ILIKE :searchParam OR parent.email ILIKE :searchParam)",
        { searchParam: `%${searchParam}%` },
      );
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
      queryBuilder.andWhere(
        "(student.firstName ILIKE :searchParam OR student.lastName ILIKE :searchParam OR student.email ILIKE :searchParam)",
        { searchParam: `%${searchParam}%` },
      );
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
