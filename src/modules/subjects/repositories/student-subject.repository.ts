import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { StudentSubject } from "@subjectEntities/student-subject.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { PaginationConfig } from "@common/config/pagination.config";

@Injectable()
export class StudentSubjectRepository {
  constructor(
    @InjectRepository(StudentSubject)
    private readonly studentSubjectRepository: Repository<StudentSubject>,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  async create(
    studentSubject: Partial<StudentSubject>,
  ): Promise<StudentSubject> {
    try {
      console.log("Creating student subject with data:", studentSubject);
      const newStudentSubject =
        this.studentSubjectRepository.create(studentSubject);
      console.log("Created entity:", newStudentSubject);
      const result =
        await this.studentSubjectRepository.save(newStudentSubject);
      console.log("Saved result:", result);
      return result;
    } catch (error) {
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "create",
        this.constructor.name,
      );
    }
  }

  async findById(id: string): Promise<StudentSubject | null> {
    try {
      return await this.studentSubjectRepository.findOne({
        where: { id },
        relations: ["student", "subject", "createdByUser", "updatedByUser"],
      });
    } catch (error) {
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "findById",
        this.constructor.name,
      );
    }
  }

  async findByStudentAndSubject(
    studentId: string,
    subjectId: string,
  ): Promise<StudentSubject | null> {
    try {
      return await this.studentSubjectRepository.findOne({
        where: { studentId, subjectId },
        relations: ["student", "subject", "createdByUser", "updatedByUser"],
      });
    } catch (error) {
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "findByStudentAndSubject",
        this.constructor.name,
      );
    }
  }

  async findByStudentId(
    studentId: string,
    page: number = 1,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
  ): Promise<{ data: StudentSubject[]; total: number }> {
    try {
      const [data, total] = await this.studentSubjectRepository.findAndCount({
        where: { studentId },
        relations: ["student", "subject", "createdByUser", "updatedByUser"],
        skip: (page - 1) * limit,
        take: limit,
        order: { createdAt: "DESC" },
      });
      return { data, total };
    } catch (error) {
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "findByStudentId",
        this.constructor.name,
      );
    }
  }

  async findBySubjectId(
    subjectId: string,
    page: number = 1,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
  ): Promise<{ data: StudentSubject[]; total: number }> {
    try {
      const [data, total] = await this.studentSubjectRepository.findAndCount({
        where: { subjectId },
        relations: ["student", "subject", "createdByUser", "updatedByUser"],
        skip: (page - 1) * limit,
        take: limit,
        order: { createdAt: "DESC" },
      });
      return { data, total };
    } catch (error) {
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "findBySubjectId",
        this.constructor.name,
      );
    }
  }

  async findAll(
    page: number = 1,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
  ): Promise<{ data: StudentSubject[]; total: number }> {
    try {
      const [data, total] = await this.studentSubjectRepository.findAndCount({
        relations: ["student", "subject", "createdByUser", "updatedByUser"],
        skip: (page - 1) * limit,
        take: limit,
        order: { createdAt: "DESC" },
      });
      return { data, total };
    } catch (error) {
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "findAll",
        this.constructor.name,
      );
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.studentSubjectRepository.delete(id);
    } catch (error) {
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "delete",
        this.constructor.name,
      );
    }
  }

  async deleteByStudentAndSubject(
    studentId: string,
    subjectId: string,
  ): Promise<void> {
    try {
      await this.studentSubjectRepository.delete({ studentId, subjectId });
    } catch (error) {
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "deleteByStudentAndSubject",
        this.constructor.name,
      );
    }
  }

  async exists(studentId: string, subjectId: string): Promise<boolean> {
    try {
      const count = await this.studentSubjectRepository.count({
        where: { studentId, subjectId },
      });
      return count > 0;
    } catch (error) {
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "exists",
        this.constructor.name,
      );
    }
  }

  async deleteAllByStudentId(studentId: string): Promise<void> {
    try {
      await this.studentSubjectRepository.delete({ studentId });
    } catch (error) {
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "deleteAllByStudentId",
        this.constructor.name,
      );
    }
  }
}
