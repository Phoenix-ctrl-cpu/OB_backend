import { Injectable } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import { StudentRepository } from "./repositories/student.repository";
import { StudentParentRepository } from "./repositories/student-parent.repository";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { ErrorCodes } from "@exception/error-codes";
import { PaginationConfig } from "@common/config/pagination.config";
import { PaginatedResponseDto } from "@common/dto/pagination.dto";
import {
  CreateStudentDto,
  UpdateStudentDto,
  StudentResponseDto,
  StudentWithParentsResponseDto,
  StudentQueryDto,
} from "./dto/student.dto";
import {
  AssignParentToStudentDto,
  StudentParentResponseDto,
  AssignParentsToStudentResponseDto,
  StudentParentListResponseDto,
  ParentListResponseDto,
  StudentParentQueryDto,
  ParentsByStudentQueryDto,
  StudentsByParentQueryDto,
  StudentsWithParentsQueryDto,
  StudentsWithParentsListResponseDto,
  StudentWithParentsDto,
} from "./dto/student-parent.dto";
import { Student } from "./entities/student.entity";
import { StudentParent } from "./entities/student-parent.entity";
import { ParentRepository } from "./repositories/parent.repository";

@Injectable()
export class StudentService {
  private readonly logger = CustomLogger.create(StudentService.name);

  constructor(
    private readonly studentRepository: StudentRepository,
    private readonly studentParentRepository: StudentParentRepository,
    private readonly parentRepository: ParentRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  async createStudent(
    data: CreateStudentDto,
    createdBy?: string,
  ): Promise<StudentResponseDto> {
    this.logger.enter("createStudent");
    this.logger.debug(
      `Creating student with email: ${data.email}, createdBy: ${createdBy}`,
    );

    try {
      // Check if email is unique
      this.logger.debug(`Checking if email ${data.email} already exists`);
      const existingStudent = await this.studentRepository.findByEmail(
        data.email,
      );
      if (existingStudent) {
        this.logger.debug(`Email ${data.email} already exists`);
        throw new AppException(
          ErrorCodes.STUDENT_ID_ALREADY_EXISTS,
          new CustomExceptionSource(this.constructor.name, "createStudent"),
        );
      }

      this.logger.debug(`Creating student with data: ${JSON.stringify(data)}`);
      const student = await this.studentRepository.create({
        ...data,
        createdBy,
      });

      this.logger.debug(`Student created successfully with ID: ${student.id}`);
      this.logger.exit("createStudent");
      return this.mapToResponseDto(student);
    } catch (error) {
      this.logger.error("createStudent", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "createStudent",
        this.constructor.name,
      );
    }
  }

  async getAllStudentsPaginated(
    query: StudentQueryDto,
  ): Promise<PaginatedResponseDto<StudentResponseDto>> {
    this.logger.enter("getAllStudentsPaginated");
    this.logger.debug(
      `Getting paginated students with query: ${JSON.stringify(query)}`,
    );

    try {
      const {
        page = PaginationConfig.DEFAULT_PAGE,
        limit = PaginationConfig.DEFAULT_LIMIT,
        sortBy = PaginationConfig.DEFAULT_SORT_BY,
        sortOrder = PaginationConfig.DEFAULT_SORT_ORDER,
        searchParam,
        status,
        createdFrom,
        createdTo,
      } = query;

      this.logger.debug(
        `Pagination params - page: ${page}, limit: ${limit}, sortBy: ${sortBy}, sortOrder: ${sortOrder}`,
      );
      this.logger.debug(
        `Filter params - searchParam: ${searchParam}, status: ${status}, createdFrom: ${createdFrom}, createdTo: ${createdTo}`,
      );

      const result = await this.studentRepository.findPaginated({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam,
        status,
        createdFrom,
        createdTo,
      });

      this.logger.debug(
        `Found ${result.data.length} students out of ${result.total} total`,
      );
      const students = result.data.map((student) =>
        this.mapToResponseDto(student),
      );

      this.logger.exit("getAllStudentsPaginated");
      return {
        data: students,
        total: result.total,
        page,
        limit,
        totalPages: Math.ceil(result.total / limit),
        hasNext: page < Math.ceil(result.total / limit),
        hasPrev: page > 1,
      };
    } catch (error) {
      this.logger.error("getAllStudentsPaginated", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllStudentsPaginated",
        this.constructor.name,
      );
    }
  }

  async getStudentById(id: string): Promise<StudentResponseDto> {
    this.logger.enter("getStudentById");
    this.logger.debug(`Getting student by ID: ${id}`);

    try {
      const student = await this.studentRepository.findById(id);
      if (!student) {
        this.logger.debug(`Student not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "getStudentById"),
        );
      }

      this.logger.debug(
        `Student found: ${student.firstName} ${student.lastName} (${student.email})`,
      );
      this.logger.exit("getStudentById");
      return this.mapToResponseDto(student);
    } catch (error) {
      this.logger.error("getStudentById", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getStudentById",
        this.constructor.name,
      );
    }
  }

  async getStudentByEmail(email: string): Promise<StudentResponseDto> {
    this.logger.enter("getStudentByEmail");
    this.logger.debug(`Getting student by email: ${email}`);

    try {
      const student = await this.studentRepository.findByEmail(email);
      if (!student) {
        this.logger.debug(`Student not found with email: ${email}`);
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "getStudentByEmail"),
        );
      }

      this.logger.debug(
        `Student found: ${student.firstName} ${student.lastName} (${student.email})`,
      );
      this.logger.exit("getStudentByEmail");
      return this.mapToResponseDto(student);
    } catch (error) {
      this.logger.error("getStudentByEmail", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getStudentByEmail",
        this.constructor.name,
      );
    }
  }

  async getStudentWithParents(
    id: string,
  ): Promise<StudentWithParentsResponseDto> {
    this.logger.enter("getStudentWithParents");
    this.logger.debug(`Getting student with parents by ID: ${id}`);

    try {
      const student = await this.studentRepository.findByIdWithParents(id);
      if (!student) {
        this.logger.debug(`Student not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "getStudentWithParents",
          ),
        );
      }

      this.logger.debug(
        `Student found with ${student.studentParents?.length || 0} parents`,
      );
      this.logger.exit("getStudentWithParents");
      return this.mapToStudentWithParentsResponseDto(student);
    } catch (error) {
      this.logger.error("getStudentWithParents", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getStudentWithParents",
        this.constructor.name,
      );
    }
  }

  async updateStudent(
    id: string,
    data: UpdateStudentDto,
    updatedBy: string,
  ): Promise<StudentResponseDto> {
    this.logger.enter("updateStudent");
    this.logger.debug(
      `Updating student with ID: ${id}, updatedBy: ${updatedBy}`,
    );

    try {
      const existingStudent = await this.studentRepository.findById(id);
      if (!existingStudent) {
        this.logger.debug(`Student not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "updateStudent"),
        );
      }

      // Check if email is being updated and if it's unique
      if (data && "email" in data) {
        delete data.email;
      }

      this.logger.debug(`Updating student with data: ${JSON.stringify(data)}`);
      const updatedStudent = await this.studentRepository.update(id, {
        ...data,
        updatedBy,
      });

      this.logger.debug(`Student updated successfully`);
      this.logger.exit("updateStudent");
      return this.mapToResponseDto(updatedStudent);
    } catch (error) {
      this.logger.error("updateStudent", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateStudent",
        this.constructor.name,
      );
    }
  }

  async deleteStudent(id: string): Promise<void> {
    this.logger.enter("deleteStudent");
    this.logger.debug(`Deleting student with ID: ${id}`);

    try {
      const student = await this.studentRepository.findById(id);
      if (!student) {
        this.logger.debug(`Student not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "deleteStudent"),
        );
      }

      this.logger.debug(
        `Deleting student: ${student.firstName} ${student.lastName} (${student.email})`,
      );
      await this.studentRepository.delete(id);
      this.logger.debug(`Student deleted successfully`);
      this.logger.exit("deleteStudent");
    } catch (error) {
      this.logger.error("deleteStudent", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "deleteStudent",
        this.constructor.name,
      );
    }
  }

  async softDeleteStudent(id: string): Promise<void> {
    this.logger.enter("softDeleteStudent");
    this.logger.debug(`Soft deleting student with ID: ${id}`);

    try {
      const student = await this.studentRepository.findById(id);
      if (!student) {
        this.logger.debug(`Student not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "softDeleteStudent"),
        );
      }

      this.logger.debug(
        `Soft deleting student: ${student.firstName} ${student.lastName} (${student.email})`,
      );
      await this.studentRepository.softDelete(id);
      this.logger.debug(`Student soft deleted successfully`);
      this.logger.exit("softDeleteStudent");
    } catch (error) {
      this.logger.error("softDeleteStudent", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "softDeleteStudent",
        this.constructor.name,
      );
    }
  }

  private mapToResponseDto(student: Student): StudentResponseDto {
    return {
      id: student.id,
      email: student.email,
      firstName: student.firstName,
      lastName: student.lastName,
      street: student.street,
      city: student.city,
      state: student.state,
      zip: student.zip,
      school: student.school,
      grade: student.grade,
      gender: student.gender,
      notes: student.notes,
      mobilePhone: student.mobilePhone,
      homePhone: student.homePhone,
      dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth) : null,
      status: student.status,
      isDeleted: student.isDeleted,
      createdAt: student.createdAt,
      updatedAt: student.updatedAt,
      createdBy: student.createdBy,
      updatedBy: student.updatedBy,
      parents: student.studentParents?.map((sp) => sp.parent) || [],
      subjects: student.subjects?.map((s) => s.subject) || [],
      issues: student.issues?.map((i) => i.issue) || [],
    };
  }

  private mapToStudentWithParentsResponseDto(
    student: Student,
  ): StudentWithParentsResponseDto {
    const baseDto = this.mapToResponseDto(student);
    return {
      ...baseDto,
      parents: student.studentParents?.map((sp) => sp.parent) || [],
    };
  }

  // Student-Parent relationship methods
  async assignParentToStudent(
    studentId: string,
    assignParentDto: AssignParentToStudentDto,
    createdBy?: string,
  ): Promise<AssignParentsToStudentResponseDto> {
    this.logger.enter("assignParentToStudent");
    this.logger.debug(
      `Assigning ${assignParentDto.parentIds.length} parent(s) to student ${studentId}`,
    );

    try {
      // Check if student exists
      const student = await this.studentRepository.findById(studentId);
      if (!student) {
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "assignParentToStudent",
          ),
        );
      }

      // Bulk validation: Fetch all parents using IN clause
      this.logger.debug(
        `Validating ${assignParentDto.parentIds.length} parent(s) using bulk query`,
      );
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      const validParents = await this.parentRepository.findByIds(
        assignParentDto.parentIds,
      );
      const validParentIds: Set<string> = new Set(
        validParents.map((p) => p.id),
      );

      // Identify which parent IDs don't exist
      const invalidParentIds: string[] = assignParentDto.parentIds.filter(
        (id: string) => !validParentIds.has(id),
      );
      if (invalidParentIds.length > 0) {
        this.logger.warn(
          `Parent IDs not found: ${invalidParentIds.join(", ")}`,
        );
      }

      // If no valid parents found, skip to return
      if (validParents.length === 0) {
        throw new AppException(
          ErrorCodes.NOT_NEW_ASSIGNED_PARENT,
          new CustomExceptionSource(
            this.constructor.name,
            "assignParentToStudent",
          ),
        );
      }

      // Bulk check: Find existing relationships using IN clause
      this.logger.debug(`Checking for existing relationships using bulk query`);
      /* eslint-disable @typescript-eslint/no-unsafe-call */
      const existingRelationships =
        await this.studentParentRepository.findExistingRelationships(
          studentId,
          Array.from(validParentIds),
        );
      /* eslint-enable @typescript-eslint/no-unsafe-call */
      const existingParentIds: Set<string> = new Set(
        existingRelationships.map((rel: StudentParent) => rel.parentId),
      );

      // Determine which parents need new relationships
      const newParentIds: string[] = Array.from(validParentIds).filter(
        (id: string) => !existingParentIds.has(id),
      );

      // If no new relationships to create, return early
      if (newParentIds.length === 0) {
        this.logger.warn(`All relationships already exist, no new assignments`);
        throw new AppException(
          ErrorCodes.NOT_NEW_ASSIGNED_PARENT,
          new CustomExceptionSource(
            this.constructor.name,
            "assignParentToStudent",
          ),
        );
      }

      // Bulk insert: Create all new relationships at once
      this.logger.debug(
        `Creating ${newParentIds.length} new relationship(s) using bulk insert`,
      );
      const relationshipsToCreate: Partial<StudentParent>[] = newParentIds.map(
        (parentId: string) => ({
          studentId,
          parentId,
          createdBy,
          updatedBy: createdBy,
        }),
      );

      /* eslint-disable @typescript-eslint/no-unsafe-call */
      const createdRelationships =
        await this.studentParentRepository.bulkCreateStudentParents(
          relationshipsToCreate,
        );

      // Bulk fetch: Load all created relationships with their relations in a single query
      this.logger.debug(
        `Fetching ${createdRelationships.length} created relationship(s) with relations using bulk query`,
      );
      const createdRelationshipIds: string[] = createdRelationships.map(
        (rel: StudentParent) => rel.id,
      );
      const relationshipsWithData =
        await this.studentParentRepository.findByIdsWithRelations(
          createdRelationshipIds,
        );
      /* eslint-enable @typescript-eslint/no-unsafe-call */

      const createdRelationshipsDto: StudentParentResponseDto[] =
        relationshipsWithData.map((rel: StudentParent) =>
          this.mapStudentParentToResponseDto(rel),
        );

      // All parent IDs that were skipped (invalid or already existing)
      const skippedParentIds: string[] = [
        ...invalidParentIds,
        ...Array.from(existingParentIds),
      ];

      const response: AssignParentsToStudentResponseDto = {
        data: createdRelationshipsDto,
        created: createdRelationshipsDto.length,
        skipped: skippedParentIds,
        message: `Successfully assigned ${createdRelationshipsDto.length} parent(s) to student`,
      };

      this.logger.exit("assignParentToStudent");
      return response;
    } catch (error: unknown) {
      this.logger.error("Error assigning parents to student", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "assignParentToStudent",
        this.constructor.name,
      );
    }
  }

  async assignParentToStudentV1(
    studentId: string,
    assignParentDto: AssignParentToStudentDto,
    createdBy?: string,
  ): Promise<AssignParentsToStudentResponseDto> {
    this.logger.enter("assignParentToStudentV1");
    this.logger.debug(
      `Assigning ${assignParentDto.parentIds.length} parent(s) to student ${studentId} (v1 - with deletion)`,
    );

    try {
      // Check if student exists
      const student = await this.studentRepository.findById(studentId);
      if (!student) {
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "assignParentToStudentV1",
          ),
        );
      }

      // Step 1: Bulk delete all existing student-parent relationships
      this.logger.debug(
        `Deleting all existing relationships for student ${studentId} using bulk delete`,
      );
      /* eslint-disable @typescript-eslint/no-unsafe-call */
      const deletedCount =
        await this.studentParentRepository.bulkDeleteByStudentId(studentId);
      /* eslint-enable @typescript-eslint/no-unsafe-call */
      this.logger.debug(
        `Deleted ${deletedCount} existing relationship(s) in bulk`,
      );

      // Step 2: Bulk validation - Fetch all parents using IN clause
      this.logger.debug(
        `Validating ${assignParentDto.parentIds.length} parent(s) using bulk query`,
      );
      const uniqueParentIds = Array.from(new Set(assignParentDto.parentIds));
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      const validParents =
        await this.parentRepository.findByIds(uniqueParentIds);
      const validParentIds: string[] = validParents.map((p) => p.id);

      // Identify which parent IDs don't exist
      const invalidParentIds: string[] = uniqueParentIds.filter(
        (id: string) => !validParentIds.includes(id),
      );
      if (invalidParentIds.length > 0) {
        this.logger.warn(
          `Parent IDs not found: ${invalidParentIds.join(", ")}`,
        );
      }

      // If no valid parents found, return early
      if (validParents.length === 0) {
        this.logger.warn(`No valid parents to assign`);
        throw new AppException(
          ErrorCodes.NOT_NEW_ASSIGNED_PARENT,
          new CustomExceptionSource(
            this.constructor.name,
            "assignParentToStudentV1",
          ),
        );
      }

      // Step 3: Bulk insert - Create all new relationships at once
      this.logger.debug(
        `Creating ${validParentIds.length} new relationship(s) using bulk insert`,
      );
      const relationshipsToCreate: Partial<StudentParent>[] =
        validParentIds.map((parentId: string) => ({
          studentId,
          parentId,
          createdBy,
          updatedBy: createdBy,
        }));

      /* eslint-disable @typescript-eslint/no-unsafe-call */
      const createdRelationships =
        await this.studentParentRepository.bulkCreateStudentParents(
          relationshipsToCreate,
        );

      // Step 4: Bulk fetch - Load all created relationships with their relations in a single query
      this.logger.debug(
        `Fetching ${createdRelationships.length} created relationship(s) with relations using bulk query`,
      );
      const createdRelationshipIds: string[] = createdRelationships.map(
        (rel: StudentParent) => rel.id,
      );
      const relationshipsWithData =
        await this.studentParentRepository.findByIdsWithRelations(
          createdRelationshipIds,
        );
      /* eslint-enable @typescript-eslint/no-unsafe-call */

      const createdRelationshipsDto: StudentParentResponseDto[] =
        relationshipsWithData.map((rel: StudentParent) =>
          this.mapStudentParentToResponseDto(rel),
        );

      const response: AssignParentsToStudentResponseDto = {
        data: createdRelationshipsDto,
        created: createdRelationshipsDto.length,
        skipped: invalidParentIds,
        message: `Successfully replaced parent associations - assigned ${createdRelationshipsDto.length} parent(s) to student`,
      };

      this.logger.exit("assignParentToStudentV1");
      return response;
    } catch (error: unknown) {
      this.logger.error("Error assigning parents to student (v1)", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "assignParentToStudentV1",
        this.constructor.name,
      );
    }
  }

  async removeParentFromStudent(
    studentId: string,
    parentId: string,
  ): Promise<void> {
    this.logger.enter("removeParentFromStudent");
    this.logger.debug(`Removing parent ${parentId} from student ${studentId}`);

    try {
      const relationship =
        await this.studentParentRepository.findByStudentAndParent(
          studentId,
          parentId,
        );

      if (!relationship) {
        throw new AppException(
          ErrorCodes.STUDENT_PARENT_RELATIONSHIP_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "removeParentFromStudent",
          ),
        );
      }

      await this.studentParentRepository.deleteStudentParent(relationship.id);
      this.logger.exit("removeParentFromStudent");
    } catch (error: unknown) {
      this.logger.error("Error removing parent from student", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "removeParentFromStudent",
        this.constructor.name,
      );
    }
  }

  async getParentsByStudent(
    studentId: string,
    queryOptions?: ParentsByStudentQueryDto,
  ): Promise<ParentListResponseDto> {
    this.logger.enter("getParentsByStudent");
    this.logger.debug(`Getting parents for student ${studentId}`);

    try {
      // Check if student exists
      const student = await this.studentRepository.findById(studentId);
      if (!student) {
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "getParentsByStudent",
          ),
        );
      }

      let relationships: { data: StudentParent[]; total: number };
      if (queryOptions) {
        relationships =
          await this.studentParentRepository.findParentsByStudentPaginated(
            studentId,
            queryOptions,
          );
      } else {
        const allRelationships =
          await this.studentParentRepository.findByStudentId(studentId);
        relationships = {
          data: allRelationships,
          total: allRelationships.length,
        };
      }

      const parents = relationships.data.map((rel) => rel.parent);

      this.logger.exit("getParentsByStudent");
      return {
        data: parents,
        total: relationships.total,
      };
    } catch (error: unknown) {
      this.logger.error("Error getting parents by student", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getParentsByStudent",
        this.constructor.name,
      );
    }
  }

  async getStudentsByParent(
    parentId: string,
    queryOptions?: StudentsByParentQueryDto,
  ): Promise<StudentParentListResponseDto> {
    this.logger.enter("getStudentsByParent");
    this.logger.debug(`Getting students for parent ${parentId}`);

    try {
      // Check if parent exists
      const parent = await this.parentRepository.findById(parentId);
      if (!parent) {
        throw new AppException(
          ErrorCodes.PARENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "getStudentsByParent",
          ),
        );
      }

      let relationships: { data: StudentParent[]; total: number };
      if (queryOptions) {
        relationships =
          await this.studentParentRepository.findStudentsByParentPaginated(
            parentId,
            queryOptions,
          );
      } else {
        const allRelationships =
          await this.studentParentRepository.findByParentId(parentId);
        relationships = {
          data: allRelationships,
          total: allRelationships.length,
        };
      }

      const studentParents = relationships.data.map((rel) =>
        this.mapStudentParentToResponseDto(rel),
      );

      this.logger.exit("getStudentsByParent");
      return {
        data: studentParents,
        total: relationships.total,
      };
    } catch (error: unknown) {
      this.logger.error("Error getting students by parent", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getStudentsByParent",
        this.constructor.name,
      );
    }
  }

  async getAllStudentParentRelationships(
    queryOptions?: StudentParentQueryDto,
  ): Promise<StudentParentListResponseDto> {
    this.logger.enter("getAllStudentParentRelationships");

    try {
      // Get all relationships with pagination
      let relationships: { data: StudentParent[]; total: number };
      if (queryOptions) {
        relationships =
          await this.studentParentRepository.findPaginated(queryOptions);
      } else {
        relationships = await this.studentParentRepository.findAll();
      }

      const studentParents = relationships.data.map((rel) =>
        this.mapStudentParentToResponseDto(rel),
      );

      this.logger.exit("getAllStudentParentRelationships");
      return {
        data: studentParents,
        total: relationships.total,
      };
    } catch (error: unknown) {
      this.logger.error(
        "Error getting all student-parent relationships",
        error,
      );
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllStudentParentRelationships",
        this.constructor.name,
      );
    }
  }

  async getStudentsWithParents(
    queryOptions?: StudentsWithParentsQueryDto,
  ): Promise<StudentsWithParentsListResponseDto> {
    this.logger.enter("getStudentsWithParents");

    try {
      // Get students with their parents using pagination
      const students =
        await this.studentRepository.findStudentsWithParentsPaginated(
          queryOptions,
        );

      const studentsWithParents = students.data.map((student) =>
        this.mapStudentToStudentWithParentsDto(student),
      );

      this.logger.exit("getStudentsWithParents");
      return {
        data: studentsWithParents,
        total: students.total,
      };
    } catch (error: unknown) {
      this.logger.error("Error getting students with parents", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getStudentsWithParents",
        this.constructor.name,
      );
    }
  }

  private mapStudentToStudentWithParentsDto(
    student: Student,
  ): StudentWithParentsDto {
    return {
      id: student.id,
      email: student.email,
      firstName: student.firstName,
      lastName: student.lastName,
      street: student.street,
      city: student.city,
      state: student.state,
      zip: student.zip,
      school: student.school,
      grade: student.grade,
      gender: student.gender,
      notes: student.notes,
      mobilePhone: student.mobilePhone,
      homePhone: student.homePhone,
      dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth) : null,
      status: student.status,
      createdAt: student.createdAt,
      updatedAt: student.updatedAt,
      parents:
        student.studentParents?.map((sp) => ({
          id: sp.parent.id,
          email: sp.parent.email,
          firstName: sp.parent.firstName,
          lastName: sp.parent.lastName,
          mobilePhone: sp.parent.mobilePhone,
          homePhone: sp.parent.homePhone,
          workPhone: sp.parent.workPhone,
        })) || [],
    };
  }

  private mapStudentParentToResponseDto(
    studentParent: StudentParent,
  ): StudentParentResponseDto {
    return {
      id: studentParent.id,
      studentId: studentParent.studentId,
      parentId: studentParent.parentId,
      createdAt: studentParent.createdAt,
      updatedAt: studentParent.updatedAt,
      createdBy: studentParent.createdBy,
      updatedBy: studentParent.updatedBy,
      student: studentParent.student
        ? {
            id: studentParent.student.id,
            email: studentParent.student.email,
            firstName: studentParent.student.firstName,
            lastName: studentParent.student.lastName,
          }
        : undefined,
      parent: studentParent.parent
        ? {
            id: studentParent.parent.id,
            email: studentParent.parent.email,
            firstName: studentParent.parent.firstName,
            lastName: studentParent.parent.lastName,
          }
        : undefined,
    };
  }
}
