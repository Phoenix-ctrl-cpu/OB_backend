import { Injectable, forwardRef, Inject } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import { StudentRepository } from "./repositories/student.repository";
import { StudentParentRepository } from "./repositories/student-parent.repository";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { BaseService } from "@common/services/base.service";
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
  AssignSingleParentToStudentDto,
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
import { AssignmentService } from "../assignments/assignment.service";
import { Gender } from "@common/enums/user.enums";

@Injectable()
export class StudentService extends BaseService {
  protected readonly logger = CustomLogger.create(StudentService.name);

  constructor(
    private readonly studentRepository: StudentRepository,
    private readonly studentParentRepository: StudentParentRepository,
    private readonly parentRepository: ParentRepository,
    @Inject(forwardRef(() => AssignmentService))
    private readonly assignmentService: AssignmentService,
    protected readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {
    super();
  }

  async createStudent(
    data: CreateStudentDto,
    createdBy?: string,
  ): Promise<StudentResponseDto> {
    return this.executeWithErrorHandling("createStudent", async () => {
      this.logger.debug(
        `Creating student with email: ${data.email}, createdBy: ${createdBy}`,
      );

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

      const student = await this.studentRepository.create({
        ...data,
        createdBy,
      });

      this.logger.debug(`Student created successfully with ID: ${student.id}`);
      return await this.mapToResponseDto(student);
    });
  }

  async getAllStudentsPaginated(
    query: StudentQueryDto,
  ): Promise<PaginatedResponseDto<StudentResponseDto>> {
    return this.executeWithErrorHandling(
      "getAllStudentsPaginated",
      async () => {
        this.logger.debug(
          `Getting paginated students with query: ${JSON.stringify(query)}`,
        );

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
        const students = await Promise.all(
          result.data.map((student) => this.mapToResponseDto(student)),
        );

        return {
          data: students,
          total: result.total,
          page,
          limit,
          totalPages: Math.ceil(result.total / limit),
          hasNext: page < Math.ceil(result.total / limit),
          hasPrev: page > 1,
        };
      },
    );
  }

  async getStudentById(id: string): Promise<StudentResponseDto> {
    return this.executeWithErrorHandling("getStudentById", async () => {
      this.logger.debug(`Getting student by ID: ${id}`);
      const student = await this.findStudentOrThrow(id, "getStudentById");
      this.logStudentFound(student);
      return await this.mapToResponseDto(student);
    });
  }

  async getStudentByEmail(email: string): Promise<StudentResponseDto> {
    return this.executeWithErrorHandling("getStudentByEmail", async () => {
      this.logger.debug(`Getting student by email: ${email}`);
      const student = await this.studentRepository.findByEmail(email);
      if (!student) {
        this.logger.debug(`Student not found with email: ${email}`);
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "getStudentByEmail"),
        );
      }
      this.logStudentFound(student);
      return await this.mapToResponseDto(student);
    });
  }

  async getStudentWithParents(
    id: string,
  ): Promise<StudentWithParentsResponseDto> {
    return this.executeWithErrorHandling("getStudentWithParents", async () => {
      this.logger.debug(`Getting student with parents by ID: ${id}`);
      const student = await this.findStudentWithParentsOrThrow(
        id,
        "getStudentWithParents",
      );
      this.logger.debug(
        `Student found with ${student.studentParents?.length || 0} parents`,
      );
      return this.mapToStudentWithParentsResponseDto(student);
    });
  }

  async updateStudent(
    id: string,
    data: UpdateStudentDto,
    updatedBy: string,
  ): Promise<StudentResponseDto> {
    return this.executeWithErrorHandling("updateStudent", async () => {
      this.logger.debug(
        `Updating student with ID: ${id}, updatedBy: ${updatedBy}`,
      );

      const existingStudent = await this.findStudentOrThrow(
        id,
        "updateStudent",
      );

      // Check if email is being updated and if it's unique
      if (data.email && data.email !== existingStudent.email) {
        this.logger.debug(
          `Checking if email ${data.email} already exists for update`,
        );
        const studentWithEmail = await this.studentRepository.findByEmail(
          data.email,
        );
        if (studentWithEmail && studentWithEmail.id !== id) {
          this.logger.debug(`Email ${data.email} already exists`);
          throw new AppException(
            ErrorCodes.STUDENT_ID_ALREADY_EXISTS,
            new CustomExceptionSource(this.constructor.name, "updateStudent"),
          );
        }
      }

      const updatedStudent = await this.studentRepository.update(id, {
        ...data,
        updatedBy,
      });

      this.logger.debug(`Student updated successfully`);
      return await this.mapToResponseDto(updatedStudent);
    });
  }

  async deleteStudent(id: string): Promise<void> {
    return this.executeWithErrorHandling("deleteStudent", async () => {
      await this.findStudentOrThrow(id, "deleteStudent");
      await this.studentRepository.delete(id);
      this.logger.debug(`Student deleted successfully`);
    });
  }

  async softDeleteStudent(id: string): Promise<void> {
    return this.executeWithErrorHandling("softDeleteStudent", async () => {
      await this.findStudentOrThrow(id, "softDeleteStudent");
      await this.studentRepository.softDelete(id);
      this.logger.debug(`Student soft deleted successfully`);
    });
  }

  /**
   * Maps base student fields (reusable across different response types)
   */
  /**
   * Capitalizes the first letter of gender value for display
   * @param gender Gender value (e.g., "male", "female", "other", "prefer_not_to_say")
   * @returns Capitalized gender value (e.g., "Male", "Female", "Other", "Prefer_not_to_say")
   */
  private capitalizeGender(gender?: string | null): string | undefined {
    if (!gender) {
      return undefined;
    }
    // Capitalize first letter, keep rest lowercase
    return gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase();
  }

  private mapBaseStudentFields(student: Student) {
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
      gender: this.capitalizeGender(student.gender) as Gender,
      notes: student.notes,
      mobilePhone: student.mobilePhone,
      homePhone: student.homePhone,
      graduationYear: student.graduationYear || null,
      status: student.status,
      isDeleted: student.isDeleted,
      createdAt: student.createdAt,
      updatedAt: student.updatedAt,
      createdBy: student.createdBy,
      updatedBy: student.updatedBy,
    };
  }

  private async mapToResponseDto(
    student: Student,
  ): Promise<StudentResponseDto> {
    const assignments = student.assignments?.map((a) => a.assignment) || [];

    // Generate assignment titles
    if (assignments.length > 0) {
      const assignmentIds = assignments.map((a) => a.id);
      const titles =
        await this.assignmentService.generateAssignmentTitles(assignmentIds);

      // Add generated titles to assignments
      assignments.forEach((assignment) => {
        assignment.title = titles[assignment.id] || assignment.title;
      });
    }

    const baseFields = this.mapBaseStudentFields(student);
    return {
      ...baseFields,
      parents: student.studentParents?.map((sp) => sp.parent) || [],
      subjects: student.subjects?.map((s) => s.subject) || [],
      issues: student.issues?.map((i) => i.issue) || [],
      assignments,
    };
  }

  private mapToStudentWithParentsResponseDto(
    student: Student,
  ): StudentWithParentsResponseDto {
    const baseFields = this.mapBaseStudentFields(student);
    return {
      ...baseFields,
      parents: student.studentParents?.map((sp) => sp.parent) || [],
    };
  }

  // Student-Parent relationship methods
  async assignParentToStudent(
    studentId: string,
    assignParentDto: AssignParentToStudentDto,
    createdBy?: string,
  ): Promise<AssignParentsToStudentResponseDto> {
    return this.executeWithErrorHandling("assignParentToStudent", async () => {
      this.logger.debug(
        `Assigning ${assignParentDto.parentIds.length} parent(s) to student ${studentId}`,
      );

      // Check if student exists
      await this.findStudentOrThrow(studentId, "assignParentToStudent");

      // Bulk validation: Fetch all parents using IN clause
      const { validParentIds, invalidParentIds } = await this.validateParentIds(
        assignParentDto.parentIds,
        "assignParentToStudent",
      );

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

      // Bulk insert and fetch: Create all new relationships at once
      const createdRelationshipsDto =
        await this.bulkCreateAndFetchRelationships(
          newParentIds,
          studentId,
          createdBy,
        );

      // All parent IDs that were skipped (invalid or already existing)
      const skippedParentIds: string[] = [
        ...invalidParentIds,
        ...Array.from(existingParentIds),
      ];

      return {
        data: createdRelationshipsDto,
        created: createdRelationshipsDto.length,
        skipped: skippedParentIds,
        message: `Successfully assigned ${createdRelationshipsDto.length} parent(s) to student`,
      };
    });
  }

  async assignParentToStudentV1(
    studentId: string,
    assignParentDto: AssignParentToStudentDto,
    createdBy?: string,
  ): Promise<AssignParentsToStudentResponseDto> {
    return this.executeWithErrorHandling(
      "assignParentToStudentV1",
      async () => {
        this.logger.debug(
          `Assigning ${assignParentDto.parentIds.length} parent(s) to student ${studentId} (v1 - with deletion)`,
        );

        // Check if student exists
        await this.findStudentOrThrow(studentId, "assignParentToStudentV1");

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
        const uniqueParentIds = Array.from(new Set(assignParentDto.parentIds));
        const { validParentIds, invalidParentIds } =
          await this.validateParentIds(
            uniqueParentIds,
            "assignParentToStudentV1",
          );

        // Step 3: Bulk insert and fetch - Create all new relationships at once
        const createdRelationshipsDto =
          await this.bulkCreateAndFetchRelationships(
            validParentIds,
            studentId,
            createdBy,
          );

        return {
          data: createdRelationshipsDto,
          created: createdRelationshipsDto.length,
          skipped: invalidParentIds,
          message: `Successfully replaced parent associations - assigned ${createdRelationshipsDto.length} parent(s) to student`,
        };
      },
    );
  }

  async assignSingleParentToStudent(
    studentId: string,
    assignSingleParentDto: AssignSingleParentToStudentDto,
    createdBy?: string,
  ): Promise<StudentParentResponseDto> {
    return this.executeWithErrorHandling(
      "assignSingleParentToStudent",
      async () => {
        this.logger.debug(
          `Assigning single parent ${assignSingleParentDto.parentId} to student ${studentId}`,
        );

        // Check if student exists
        await this.findStudentOrThrow(studentId, "assignSingleParentToStudent");

        // Check if parent exists
        const parent = await this.parentRepository.findByParentId(
          assignSingleParentDto.parentId,
        );
        if (!parent) {
          throw new AppException(
            ErrorCodes.PARENT_NOT_FOUND,
            new CustomExceptionSource(
              this.constructor.name,
              "assignSingleParentToStudent",
            ),
          );
        }

        // Check if relationship already exists
        const existingRelationship =
          await this.studentParentRepository.findByStudentAndParent(
            studentId,
            assignSingleParentDto.parentId,
          );

        if (existingRelationship) {
          throw new AppException(
            ErrorCodes.NOT_NEW_ASSIGNED_PARENT,
            new CustomExceptionSource(
              this.constructor.name,
              "assignSingleParentToStudent",
            ),
          );
        }

        // Create the relationship
        await this.studentParentRepository.createStudentParent({
          studentId,
          parentId: assignSingleParentDto.parentId,
          createdBy,
          updatedBy: createdBy,
        });

        // Fetch the relationship with relations
        const relationshipWithData =
          await this.studentParentRepository.findByStudentAndParent(
            studentId,
            assignSingleParentDto.parentId,
          );

        if (!relationshipWithData) {
          throw new AppException(
            ErrorCodes.STUDENT_PARENT_RELATIONSHIP_NOT_FOUND,
            new CustomExceptionSource(
              this.constructor.name,
              "assignSingleParentToStudent",
            ),
          );
        }

        return this.mapStudentParentToResponseDto(relationshipWithData);
      },
    );
  }

  async removeParentFromStudent(
    studentId: string,
    parentId: string,
  ): Promise<void> {
    return this.executeWithErrorHandling(
      "removeParentFromStudent",
      async () => {
        this.logger.debug(
          `Removing parent ${parentId} from student ${studentId}`,
        );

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
      },
    );
  }

  /**
   * Helper to handle optional query options (with/without pagination)
   */
  private async handleQueryWithOptionalPagination<T, Q>(
    queryOptions: Q | undefined,
    paginatedFn: (options: Q) => Promise<{ data: T[]; total: number }>,
    allFn: () => Promise<T[]>,
  ): Promise<{ data: T[]; total: number }> {
    if (queryOptions) {
      return await paginatedFn(queryOptions);
    } else {
      const allData = await allFn();
      return {
        data: allData,
        total: allData.length,
      };
    }
  }

  async getParentsByStudent(
    studentId: string,
    queryOptions?: ParentsByStudentQueryDto,
  ): Promise<ParentListResponseDto> {
    return this.executeWithErrorHandling("getParentsByStudent", async () => {
      this.logger.debug(`Getting parents for student ${studentId}`);

      // Check if student exists
      await this.findStudentOrThrow(studentId, "getParentsByStudent");

      const relationships = await this.handleQueryWithOptionalPagination(
        queryOptions,
        (options) =>
          this.studentParentRepository.findParentsByStudentPaginated(
            studentId,
            options,
          ),
        () => this.studentParentRepository.findByStudentId(studentId),
      );

      const parents = relationships.data.map((rel) => rel.parent);

      return {
        data: parents,
        total: relationships.total,
      };
    });
  }

  async getStudentsByParent(
    parentId: string,
    queryOptions?: StudentsByParentQueryDto,
  ): Promise<StudentParentListResponseDto> {
    return this.executeWithErrorHandling("getStudentsByParent", async () => {
      this.logger.debug(`Getting students for parent ${parentId}`);

      // Check if parent exists
      await this.findParentOrThrow(parentId, "getStudentsByParent");

      const relationships = await this.handleQueryWithOptionalPagination(
        queryOptions,
        (options) =>
          this.studentParentRepository.findStudentsByParentPaginated(
            parentId,
            options,
          ),
        () => this.studentParentRepository.findByParentId(parentId),
      );

      const studentParents = relationships.data.map((rel) =>
        this.mapStudentParentToResponseDto(rel),
      );

      return {
        data: studentParents,
        total: relationships.total,
      };
    });
  }

  async getAllStudentParentRelationships(
    queryOptions?: StudentParentQueryDto,
  ): Promise<StudentParentListResponseDto> {
    return this.executeWithErrorHandling(
      "getAllStudentParentRelationships",
      async () => {
        // Get all relationships with pagination
        const relationships = await this.handleQueryWithOptionalPagination(
          queryOptions,
          (options) => this.studentParentRepository.findPaginated(options),
          () => this.studentParentRepository.findAll().then((r) => r.data),
        );

        const studentParents = relationships.data.map((rel) =>
          this.mapStudentParentToResponseDto(rel),
        );

        return {
          data: studentParents,
          total: relationships.total,
        };
      },
    );
  }

  async getStudentsWithParents(
    queryOptions?: StudentsWithParentsQueryDto,
  ): Promise<StudentsWithParentsListResponseDto> {
    return this.executeWithErrorHandling("getStudentsWithParents", async () => {
      // Get students with their parents using pagination
      const students =
        await this.studentRepository.findStudentsWithParentsPaginated(
          queryOptions,
        );

      const studentsWithParents = students.data.map((student) =>
        this.mapStudentToStudentWithParentsDto(student),
      );

      return {
        data: studentsWithParents,
        total: students.total,
      };
    });
  }

  /**
   * Maps person basic info (id, email, firstName, lastName)
   */
  private mapPersonBasicInfo(person: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  }) {
    return {
      id: person.id,
      email: person.email,
      firstName: person.firstName,
      lastName: person.lastName,
    };
  }

  private mapStudentToStudentWithParentsDto(
    student: Student,
  ): StudentWithParentsDto {
    const baseFields = this.mapBaseStudentFields(student);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { isDeleted, createdBy, updatedBy, ...fieldsForDto } = baseFields;
    return {
      ...fieldsForDto,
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
        ? this.mapPersonBasicInfo(studentParent.student)
        : undefined,
      parent: studentParent.parent
        ? this.mapPersonBasicInfo(studentParent.parent)
        : undefined,
    };
  }

  /**
   * Finds a student by ID or throws an exception if not found
   */
  private async findStudentOrThrow(
    id: string,
    methodName: string,
  ): Promise<Student> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      this.logger.debug(`Student not found with ID: ${id}`);
      throw new AppException(
        ErrorCodes.STUDENT_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }
    return student;
  }

  /**
   * Finds a student with parents by ID or throws an exception if not found
   */
  private async findStudentWithParentsOrThrow(
    id: string,
    methodName: string,
  ): Promise<Student> {
    const student = await this.studentRepository.findByIdWithParents(id);
    if (!student) {
      this.logger.debug(`Student not found with ID: ${id}`);
      throw new AppException(
        ErrorCodes.STUDENT_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }
    return student;
  }

  /**
   * Finds a parent by ID or throws an exception if not found
   */
  private async findParentOrThrow(
    parentId: string,
    methodName: string,
  ): Promise<void> {
    const parent = await this.parentRepository.findById(parentId);
    if (!parent) {
      throw new AppException(
        ErrorCodes.PARENT_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }
  }

  /**
   * Logs student found message
   */
  private logStudentFound(student: Student): void {
    this.logger.debug(
      `Student found: ${student.firstName} ${student.lastName} (${student.email})`,
    );
  }

  /**
   * Validates parent IDs and returns valid and invalid IDs
   * Preserves the original order of parent IDs in the input array
   */
  private async validateParentIds(
    parentIds: string[],
    methodName: string,
  ): Promise<{ validParentIds: string[]; invalidParentIds: string[] }> {
    this.logger.debug(
      `Validating ${parentIds.length} parent(s) using bulk query`,
    );
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    const validParents = await this.parentRepository.findByIds(parentIds);
    // Create a Set for quick lookup of valid parent IDs
    const validParentIdsSet = new Set(validParents.map((p) => p.id));

    // Preserve the original order by iterating through parentIds in order
    const validParentIds: string[] = [];
    const invalidParentIds: string[] = [];

    for (const id of parentIds) {
      if (validParentIdsSet.has(id)) {
        validParentIds.push(id);
      } else {
        invalidParentIds.push(id);
      }
    }

    if (invalidParentIds.length > 0) {
      this.logger.warn(`Parent IDs not found: ${invalidParentIds.join(", ")}`);
    }

    // If no valid parents found, throw exception
    if (validParents.length === 0) {
      throw new AppException(
        ErrorCodes.NOT_NEW_ASSIGNED_PARENT,
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }

    return { validParentIds, invalidParentIds };
  }

  /**
   * Bulk creates relationships and fetches them with relations
   */
  private async bulkCreateAndFetchRelationships(
    parentIds: string[],
    studentId: string,
    createdBy?: string,
  ): Promise<StudentParentResponseDto[]> {
    this.logger.debug(
      `Creating ${parentIds.length} new relationship(s) using bulk insert`,
    );
    const relationshipsToCreate: Partial<StudentParent>[] = parentIds.map(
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

    return relationshipsWithData.map((rel: StudentParent) =>
      this.mapStudentParentToResponseDto(rel),
    );
  }
}
