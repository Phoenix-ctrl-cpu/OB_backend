import { Injectable } from "@nestjs/common";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { CustomLogger } from "@logger/custom-logger";
import { SubjectRepository } from "./repositories/subject.repository";
import { TutorSubjectRepository } from "./repositories/tutor-subject.repository";
import { StudentSubjectRepository } from "./repositories/student-subject.repository";
import { AssignmentSubjectRepository } from "../assignments/repositories/assignment-subject.repository";
import { UserRepository } from "@userRepositories/user.repository";
import { StudentRepository } from "@userRepositories/student.repository";
import { Subject } from "./entities/subject.entity";
import { StudentSubject } from "./entities/student-subject.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { BaseService } from "@common/services/base.service";
import {
  SubjectListResponseDto,
  SubjectResponseDto,
  mapSubjectToResponseDto,
} from "./dto/subject.dto";
import {
  AssignSubjectToTutorDto,
  TutorSubjectResponseDto,
  TutorSubjectListResponseDto,
  mapTutorSubjectToResponseDto,
} from "./dto/tutor-subject.dto";
import {
  AssignSubjectToStudentDto,
  StudentSubjectResponseDto,
  StudentSubjectListResponseDto,
  UpdateStudentSubjectsDto,
} from "./dto/student-subject.dto";
import {
  PaginatedResponseDto,
  BaseSearchPaginationDto,
} from "@common/dto/pagination.dto";
import { JwtUser } from "@common/types/jwt-user.type";
import { AppException } from "@exception/app.exception";
import { ErrorCodes } from "@exception/error-codes";
import { PaginationConfig } from "@common/config/pagination.config";
import { UserType } from "@common/enums/user.enums";

@Injectable()
export class SubjectService extends BaseService {
  protected readonly logger = CustomLogger.create(SubjectService.name);

  constructor(
    private readonly subjectRepository: SubjectRepository,
    private readonly tutorSubjectRepository: TutorSubjectRepository,
    private readonly studentSubjectRepository: StudentSubjectRepository,
    private readonly assignmentSubjectRepository: AssignmentSubjectRepository,
    private readonly userRepository: UserRepository,
    private readonly studentRepository: StudentRepository,
    protected readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {
    super();
  }

  /**
   * Validates subject name uniqueness
   */
  private async validateSubjectNameUniqueness(
    name: string,
    excludeId?: string,
  ): Promise<void> {
    const existingSubject = await this.subjectRepository.findByName(name);
    if (existingSubject && existingSubject.id !== excludeId) {
      this.logger.warn(`Subject with name "${name}" already exists`);
      throw new AppException(
        ErrorCodes.SUBJECT_ALREADY_EXISTS,
        new CustomExceptionSource(
          this.constructor.name,
          "validateSubjectNameUniqueness",
        ),
      );
    }
  }

  async createSubject(
    data: Partial<Subject>,
    currentUser: JwtUser,
  ): Promise<Subject> {
    return this.executeWithErrorHandling("createSubject", async () => {
      this.logger.debug(
        `Creating subject with data: ${JSON.stringify({
          name: data.name,
          createdBy: currentUser.sub,
        })}`,
      );

      // Validate subject name uniqueness (case-insensitive)
      if (data.name) {
        data.name = data.name.trim();
        this.logger.debug(
          `Checking if subject with name "${data.name}" already exists`,
        );
        await this.validateSubjectNameUniqueness(data.name);
        this.logger.debug(`Subject name "${data.name}" is available`);
      }

      data.createdBy = currentUser.sub;
      this.logger.debug("Calling repository to create subject");
      const newSubject = await this.subjectRepository.createSubject(data);
      this.logger.debug(
        `Subject created successfully with ID: ${newSubject.id}`,
      );
      return newSubject;
    });
  }

  async getAllSubjects(): Promise<Subject[]> {
    return this.executeWithErrorHandling("getAllSubjects", async () => {
      this.logger.debug("Fetching all subjects from repository");
      const subjects = await this.subjectRepository.findAll();
      this.logger.debug(
        `Retrieved ${subjects.length} subjects from repository`,
      );
      return subjects;
    });
  }

  async getAllSubjectsPaginated(
    queryDto: BaseSearchPaginationDto,
  ): Promise<SubjectListResponseDto> {
    return this.executeWithErrorHandling(
      "getAllSubjectsPaginated",
      async () => {
        const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
        const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

        this.logger.debug(
          `Fetching paginated subjects with params: ${JSON.stringify({
            page,
            limit,
            sortBy: queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY,
            sortOrder:
              queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER,
            searchParam: queryDto.searchParam || "none",
          })}`,
        );

        this.logger.debug("Calling repository findAndCountPaginated method");
        const [subjects, total] =
          await this.subjectRepository.findAndCountPaginated(queryDto);

        this.logger.debug(
          `Repository returned ${subjects.length} subjects out of ${total} total`,
        );

        const totalPages = Math.ceil(total / limit);
        const hasNext = page < totalPages;
        const hasPrev = page > 1;

        this.logger.debug(
          `Calculated pagination metadata: ${JSON.stringify({
            totalPages,
            hasNext,
            hasPrev,
            currentPage: page,
          })}`,
        );

        this.logger.debug("Mapping subjects to response DTOs");
        const result = {
          data: subjects.map(mapSubjectToResponseDto),
          page,
          limit,
          total,
          totalPages,
          hasNext,
          hasPrev,
        } as PaginatedResponseDto<SubjectResponseDto>;

        this.logger.debug(
          `Returning ${result.data.length} subjects for page ${page}`,
        );
        return result;
      },
    );
  }

  async getSubjectById(id: string): Promise<Subject | null> {
    return this.executeWithErrorHandling("getSubjectById", async () => {
      return this.subjectRepository.findById(id);
    });
  }

  async updateSubject(
    id: string,
    data: Partial<Subject>,
    currentUser: JwtUser,
  ): Promise<Subject | null> {
    return this.executeWithErrorHandling("updateSubject", async () => {
      // Validate subject name uniqueness (case-insensitive)
      if (data.name) {
        data.name = data.name.trim();
        await this.validateSubjectNameUniqueness(data.name, id);
      }

      data.updatedBy = currentUser.sub;
      return this.subjectRepository.updateSubject(id, data);
    });
  }

  /**
   * Check if a subject is in use in any service
   */
  private async isSubjectInUse(subjectId: string): Promise<boolean> {
    this.logger.debug(
      `Checking if subject ${subjectId} is in use across all services`,
    );

    // Check if subject is assigned to any assignments
    const assignmentSubjects =
      await this.assignmentSubjectRepository.findBySubjectId(subjectId);
    if (assignmentSubjects.length > 0) {
      this.logger.warn(
        `Subject ${subjectId} is in use by ${assignmentSubjects.length} assignment(s)`,
      );
      return true;
    }

    // Check if subject is assigned to any students
    const { total: studentSubjectsCount } =
      await this.studentSubjectRepository.findBySubjectId(subjectId, 1, 1);
    if (studentSubjectsCount > 0) {
      this.logger.warn(
        `Subject ${subjectId} is in use by ${studentSubjectsCount} student(s)`,
      );
      return true;
    }

    // Check if subject is assigned to any tutors
    const tutorSubjects =
      await this.tutorSubjectRepository.findBySubjectId(subjectId);
    if (tutorSubjects.length > 0) {
      this.logger.warn(
        `Subject ${subjectId} is in use by ${tutorSubjects.length} tutor(s)`,
      );
      return true;
    }

    this.logger.debug(`Subject ${subjectId} is not in use, can be deleted`);
    return false;
  }

  async deleteSubject(id: string): Promise<Subject | null> {
    return this.executeWithErrorHandling("deleteSubject", async () => {
      const subject = await this.findSubjectOrThrow(id, "deleteSubject");

      // Check if subject is in use
      const inUse = await this.isSubjectInUse(id);
      if (inUse) {
        this.logger.warn(
          `Cannot delete subject ${id} (${subject.name}) - it is currently in use`,
        );
        throw new AppException(
          ErrorCodes.SUBJECT_ALREADY_IN_USE,
          new CustomExceptionSource(this.constructor.name, "deleteSubject"),
        );
      }

      // Perform hard delete if subject is not in use
      this.logger.info(
        `Subject ${id} (${subject.name}) is not in use, performing hard delete`,
      );
      await this.subjectRepository.hardDeleteSubject(id);
      this.logger.info(`Subject ${id} (${subject.name}) has been deleted`);
      return subject;
    });
  }

  /**
   * Assign a subject to a tutor
   */
  async assignSubjectToTutor(
    assignDto: AssignSubjectToTutorDto,
    currentUser: JwtUser,
  ): Promise<TutorSubjectResponseDto> {
    return this.executeWithErrorHandling("assignSubjectToTutor", async () => {
      // Validate that the user is a tutor
      await this.validateTutor(assignDto.tutorId, "assignSubjectToTutor");

      // Validate that the subject exists
      await this.findSubjectOrThrow(
        assignDto.subjectId,
        "assignSubjectToTutor",
      );

      // Check if assignment already exists
      const existingAssignment =
        await this.tutorSubjectRepository.findByTutorAndSubject(
          assignDto.tutorId,
          assignDto.subjectId,
        );

      if (existingAssignment) {
        throw new AppException(
          ErrorCodes.DUPLICATE_ENTRY,
          new CustomExceptionSource(
            this.constructor.name,
            "assignSubjectToTutor",
          ),
        );
      }

      // Create the assignment
      const tutorSubject = await this.tutorSubjectRepository.createTutorSubject(
        {
          tutorId: assignDto.tutorId,
          subjectId: assignDto.subjectId,
          createdBy: currentUser.sub,
          updatedBy: currentUser.sub,
        },
      );

      this.logger.info(
        `Subject ${assignDto.subjectId} assigned to tutor ${assignDto.tutorId}`,
      );

      return mapTutorSubjectToResponseDto(tutorSubject);
    });
  }

  /**
   * Remove a subject assignment from a tutor
   */
  async removeSubjectFromTutor(
    tutorId: string,
    subjectId: string,
  ): Promise<void> {
    return this.executeWithErrorHandling("removeSubjectFromTutor", async () => {
      // Check if assignment exists
      const existingAssignment =
        await this.tutorSubjectRepository.findByTutorAndSubject(
          tutorId,
          subjectId,
        );

      if (!existingAssignment) {
        throw new AppException(
          ErrorCodes.ROLE_PERMISSION_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "removeSubjectFromTutor",
          ),
        );
      }

      await this.tutorSubjectRepository.deleteByTutorAndSubject(
        tutorId,
        subjectId,
      );

      this.logger.info(`Subject ${subjectId} removed from tutor ${tutorId}`);
    });
  }

  /**
   * Get all tutors assigned to a specific subject
   */
  async getTutorsBySubject(
    subjectId: string,
    page: number = 1,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
  ): Promise<TutorSubjectListResponseDto> {
    return this.executeWithErrorHandling("getTutorsBySubject", async () => {
      // Validate that the subject exists
      await this.findSubjectOrThrow(subjectId, "getTutorsBySubject");

      const [tutorSubjects, total] =
        await this.tutorSubjectRepository.getTutorsBySubjectPaginated(
          subjectId,
          page,
          limit,
        );

      const response = this.buildTutorSubjectPaginatedResponse(
        tutorSubjects,
        total,
        page,
        limit,
      );

      this.logger.info(
        `Retrieved ${response.data.length} tutors for subject ${subjectId}`,
      );

      return response;
    });
  }

  /**
   * Get all subjects assigned to a specific tutor
   */
  async getSubjectsByTutor(
    tutorId: string,
    page: number = 1,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
  ): Promise<TutorSubjectListResponseDto> {
    return this.executeWithErrorHandling("getSubjectsByTutor", async () => {
      // Validate that the tutor exists and is a tutor
      await this.validateTutor(tutorId, "getSubjectsByTutor");

      const [tutorSubjects, total] =
        await this.tutorSubjectRepository.getSubjectsByTutorPaginated(
          tutorId,
          page,
          limit,
        );

      const response = this.buildTutorSubjectPaginatedResponse(
        tutorSubjects,
        total,
        page,
        limit,
      );

      this.logger.info(
        `Retrieved ${response.data.length} subjects for tutor ${tutorId}`,
      );

      return response;
    });
  }

  /**
   * Get all tutor-subject assignments with pagination
   */
  async getAllTutorSubjectAssignments(
    page: number = 1,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
  ): Promise<TutorSubjectListResponseDto> {
    return this.executeWithErrorHandling(
      "getAllTutorSubjectAssignments",
      async () => {
        const [tutorSubjects, total] =
          await this.tutorSubjectRepository.findAllPaginated(page, limit);

        const response = this.buildTutorSubjectPaginatedResponse(
          tutorSubjects,
          total,
          page,
          limit,
        );

        this.logger.info(
          `Retrieved ${response.data.length} tutor-subject assignments`,
        );

        return response;
      },
    );
  }

  // Student-Subject Assignment Methods
  async assignSubjectToStudent(
    assignDto: AssignSubjectToStudentDto,
    currentUser: JwtUser,
  ): Promise<StudentSubjectResponseDto> {
    return this.executeWithErrorHandling("assignSubjectToStudent", async () => {
      this.logger.debug(
        `Assigning subject ${assignDto.subjectId} to student ${assignDto.studentId}`,
      );

      // Check if assignment already exists
      const existingAssignment = await this.studentSubjectRepository.exists(
        assignDto.studentId,
        assignDto.subjectId,
      );

      if (existingAssignment) {
        throw new AppException(
          ErrorCodes.DUPLICATE_ENTRY,
          new CustomExceptionSource(
            this.constructor.name,
            "assignSubjectToStudent",
          ),
        );
      }

      // Verify student exists
      await this.findStudentOrThrow(
        assignDto.studentId,
        "assignSubjectToStudent",
      );

      // Verify subject exists
      await this.findSubjectOrThrow(
        assignDto.subjectId,
        "assignSubjectToStudent",
      );

      // Create the assignment
      const studentSubject = await this.studentSubjectRepository.create({
        studentId: assignDto.studentId,
        subjectId: assignDto.subjectId,
        createdBy: currentUser.sub,
        updatedBy: currentUser.sub,
      });

      return this.mapStudentSubjectToResponseDto(studentSubject);
    });
  }

  async removeSubjectFromStudent(
    studentId: string,
    subjectId: string,
  ): Promise<void> {
    return this.executeWithErrorHandling(
      "removeSubjectFromStudent",
      async () => {
        this.logger.debug(
          `Removing subject ${subjectId} from student ${studentId}`,
        );

        const studentSubjectAssignment =
          await this.studentSubjectRepository.findByStudentAndSubject(
            studentId,
            subjectId,
          );

        if (!studentSubjectAssignment) {
          throw new AppException(
            ErrorCodes.ASSIGNMENT_NOT_FOUND,
            new CustomExceptionSource(
              this.constructor.name,
              "removeSubjectFromStudent",
            ),
          );
        }

        await this.studentSubjectRepository.delete(studentSubjectAssignment.id);
      },
    );
  }

  async updateStudentSubjects(
    studentId: string,
    updateDto: UpdateStudentSubjectsDto,
    currentUser: JwtUser,
  ): Promise<StudentSubjectListResponseDto> {
    return this.executeWithErrorHandling("updateStudentSubjects", async () => {
      this.logger.debug(
        `Updating subjects for student ${studentId} with ${updateDto.subjectIds.length} subjects`,
      );

      // Verify student exists
      await this.findStudentOrThrow(studentId, "updateStudentSubjects");

      // Verify all subjects exist
      const subjectPromises = updateDto.subjectIds.map((subjectId) =>
        this.subjectRepository.findById(subjectId),
      );
      const subjects = await Promise.all(subjectPromises);

      const invalidSubjects = subjects
        .map((subject, index) => (subject ? null : updateDto.subjectIds[index]))
        .filter(Boolean);

      if (invalidSubjects.length > 0) {
        this.logger.warn(`Invalid subject IDs: ${invalidSubjects.join(", ")}`);
        throw new AppException(
          ErrorCodes.SUBJECT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "updateStudentSubjects",
          ),
        );
      }

      // Delete all existing subject assignments for the student
      this.logger.debug(
        `Deleting all existing subject assignments for student ${studentId}`,
      );
      await this.studentSubjectRepository.deleteAllByStudentId(studentId);

      // Create new assignments
      this.logger.debug(
        `Creating ${updateDto.subjectIds.length} new subject assignments`,
      );
      const createPromises = updateDto.subjectIds.map((subjectId) =>
        this.studentSubjectRepository.create({
          studentId,
          subjectId,
          createdBy: currentUser.sub,
          updatedBy: currentUser.sub,
        }),
      );

      const newAssignments = await Promise.all(createPromises);

      this.logger.info(
        `Successfully updated subjects for student ${studentId}`,
      );

      return {
        data: newAssignments.map((item) =>
          this.mapStudentSubjectToResponseDto(item),
        ),
        total: newAssignments.length,
        page: 1,
        limit: newAssignments.length,
        totalPages: 1,
      };
    });
  }

  async getStudentsBySubject(
    subjectId: string,
    page: number = 1,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
  ): Promise<StudentSubjectListResponseDto> {
    return this.executeWithErrorHandling("getStudentsBySubject", async () => {
      this.logger.debug(`Getting students for subject ${subjectId}`);

      const { data, total } =
        await this.studentSubjectRepository.findBySubjectId(
          subjectId,
          page,
          limit,
        );

      const totalPages = Math.ceil(total / limit);

      return this.buildStudentSubjectPaginatedResponse(
        data,
        total,
        page,
        limit,
        totalPages,
      );
    });
  }

  async getSubjectsByStudent(
    studentId: string,
    page: number = 1,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
  ): Promise<StudentSubjectListResponseDto> {
    return this.executeWithErrorHandling("getSubjectsByStudent", async () => {
      this.logger.debug(`Getting subjects for student ${studentId}`);

      const { data, total } =
        await this.studentSubjectRepository.findByStudentId(
          studentId,
          page,
          limit,
        );

      const totalPages = Math.ceil(total / limit);

      return this.buildStudentSubjectPaginatedResponse(
        data,
        total,
        page,
        limit,
        totalPages,
      );
    });
  }

  async getAllStudentSubjectAssignments(
    page: number = 1,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
  ): Promise<StudentSubjectListResponseDto> {
    return this.executeWithErrorHandling(
      "getAllStudentSubjectAssignments",
      async () => {
        const { data, total } = await this.studentSubjectRepository.findAll(
          page,
          limit,
        );

        const totalPages = Math.ceil(total / limit);

        return this.buildStudentSubjectPaginatedResponse(
          data,
          total,
          page,
          limit,
          totalPages,
        );
      },
    );
  }

  private mapStudentSubjectToResponseDto(
    studentSubject: StudentSubject,
  ): StudentSubjectResponseDto {
    return {
      id: studentSubject.id,
      studentId: studentSubject.studentId,
      subjectId: studentSubject.subjectId,
      student: {
        id: studentSubject.student?.id,
        firstName: studentSubject.student?.firstName,
        lastName: studentSubject.student?.lastName,
        email: studentSubject.student?.email,
      },
      subject: {
        id: studentSubject.subject?.id,
        name: studentSubject.subject?.name,
      },
      createdAt: studentSubject.createdAt,
      updatedAt: studentSubject.updatedAt,
      createdBy: studentSubject.createdBy,
      updatedBy: studentSubject.updatedBy,
    };
  }

  /**
   * Finds a subject by ID or throws an exception if not found
   */
  private async findSubjectOrThrow(
    subjectId: string,
    methodName: string,
  ): Promise<Subject> {
    const subject = await this.subjectRepository.findById(subjectId);
    if (!subject) {
      throw new AppException(
        ErrorCodes.SUBJECT_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }
    return subject;
  }

  /**
   * Validates that a user exists and is a tutor
   */
  private async validateTutor(
    tutorId: string,
    methodName: string,
  ): Promise<void> {
    const tutor = await this.userRepository.findById(tutorId);
    if (!tutor) {
      throw new AppException(
        ErrorCodes.USER_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }

    if (tutor.type !== UserType.TUTOR) {
      throw new AppException(
        ErrorCodes.INVALID_ROLE_ASSIGNMENT,
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }
  }

  /**
   * Finds a student by ID or throws an exception if not found
   */
  private async findStudentOrThrow(
    studentId: string,
    methodName: string,
  ): Promise<void> {
    const student = await this.studentRepository.findById(studentId);
    if (!student) {
      throw new AppException(
        ErrorCodes.STUDENT_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }
  }

  /**
   * Builds paginated response for tutor-subject assignments
   */
  private buildTutorSubjectPaginatedResponse(
    tutorSubjects: unknown[],
    total: number,
    page: number,
    limit: number,
  ): TutorSubjectListResponseDto {
    const totalPages = Math.ceil(total / limit);

    return {
      data: tutorSubjects.map(mapTutorSubjectToResponseDto),
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Builds paginated response for student-subject assignments
   */
  private buildStudentSubjectPaginatedResponse(
    data: StudentSubject[],
    total: number,
    page: number,
    limit: number,
    totalPages: number,
  ): StudentSubjectListResponseDto {
    return {
      data: data.map((item) => this.mapStudentSubjectToResponseDto(item)),
      total,
      page,
      limit,
      totalPages,
    };
  }
}
