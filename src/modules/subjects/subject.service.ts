import { Injectable } from "@nestjs/common";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { CustomLogger } from "@logger/custom-logger";
import { SubjectRepository } from "./repositories/subject.repository";
import { TutorSubjectRepository } from "./repositories/tutor-subject.repository";
import { StudentSubjectRepository } from "./repositories/student-subject.repository";
import { UserRepository } from "@userRepositories/user.repository";
import { StudentRepository } from "@userRepositories/student.repository";
import { Subject } from "./entities/subject.entity";
import { StudentSubject } from "./entities/student-subject.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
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
import { PaginatedResponseDto } from "@common/dto/pagination.dto";
import { JwtUser } from "@common/types/jwt-user.type";
import { AppException } from "@exception/app.exception";
import { ErrorCodes } from "@exception/error-codes";
import { PaginationConfig } from "@common/config/pagination.config";
import { UserType } from "@common/enums/user.enums";

@Injectable()
export class SubjectService {
  private readonly logger = CustomLogger.create(SubjectService.name);

  constructor(
    private readonly subjectRepository: SubjectRepository,
    private readonly tutorSubjectRepository: TutorSubjectRepository,
    private readonly studentSubjectRepository: StudentSubjectRepository,
    private readonly userRepository: UserRepository,
    private readonly studentRepository: StudentRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  async createSubject(
    data: Partial<Subject>,
    currentUser: JwtUser,
  ): Promise<Subject> {
    this.logger.enter("createSubject");
    this.logger.debug(
      `Creating subject with data: ${JSON.stringify({
        name: data.name,
        createdBy: currentUser.sub,
      })}`,
    );

    try {
      // Convert subject name to lowercase to prevent duplicates
      if (data.name) {
        data.name = data.name.toLowerCase().trim();
      }

      this.logger.debug(
        `Checking if subject with name "${data.name}" already exists`,
      );
      const existingSubject = await this.subjectRepository.findByName(
        data.name,
      );
      if (existingSubject) {
        this.logger.warn(`Subject with name "${data.name}" already exists`);
        throw new AppException(
          ErrorCodes.SUBJECT_ALREADY_EXISTS,
          new CustomExceptionSource(this.constructor.name, "createSubject"),
        );
      }
      this.logger.debug(`Subject name "${data.name}" is available`);

      data.createdBy = currentUser.sub;
      this.logger.debug("Calling repository to create subject");
      const newSubject = await this.subjectRepository.createSubject(data);
      this.logger.debug(
        `Subject created successfully with ID: ${newSubject.id}`,
      );
      this.logger.exit("createSubject");
      return newSubject;
    } catch (error: unknown) {
      this.logger.error(
        `Error creating subject: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("createSubject");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "createSubject",
        this.constructor.name,
      );
    }
  }

  async getAllSubjects(): Promise<Subject[]> {
    this.logger.enter("getAllSubjects");
    this.logger.debug("Fetching all subjects from repository");
    try {
      const subjects = await this.subjectRepository.findAll();
      this.logger.debug(
        `Retrieved ${subjects.length} subjects from repository`,
      );
      this.logger.exit("getAllSubjects");
      return subjects;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting all subjects: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllSubjects");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllSubjects",
        this.constructor.name,
      );
    }
  }

  async getAllSubjectsPaginated(
    page: number = PaginationConfig.DEFAULT_PAGE,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
    sortBy: string = PaginationConfig.DEFAULT_SORT_BY,
    sortOrder: "ASC" | "DESC" = PaginationConfig.DEFAULT_SORT_ORDER,
    searchParam?: string,
  ): Promise<SubjectListResponseDto> {
    this.logger.enter("getAllSubjectsPaginated");
    this.logger.debug(
      `Fetching paginated subjects with params: ${JSON.stringify({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam: searchParam || "none",
      })}`,
    );

    try {
      this.logger.debug("Calling repository findAndCountPaginated method");
      const [subjects, total] =
        await this.subjectRepository.findAndCountPaginated(
          page,
          limit,
          sortBy,
          sortOrder,
          searchParam,
        );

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
      this.logger.exit("getAllSubjectsPaginated");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting paginated subjects: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllSubjectsPaginated");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllSubjectsPaginated",
        this.constructor.name,
      );
    }
  }

  async getSubjectById(id: string): Promise<Subject | null> {
    this.logger.enter("getSubjectById");
    try {
      const subject = await this.subjectRepository.findById(id);
      this.logger.exit("getSubjectById");
      return subject;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting subject by id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getSubjectById");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getSubjectById",
        this.constructor.name,
      );
    }
  }

  async updateSubject(
    id: string,
    data: Partial<Subject>,
    currentUser: JwtUser,
  ): Promise<Subject | null> {
    this.logger.enter("updateSubject");
    try {
      // Convert subject name to lowercase to prevent duplicates
      if (data.name) {
        data.name = data.name.toLowerCase().trim();

        // Check if the new name already exists (excluding current subject)
        const existingSubject = await this.subjectRepository.findByName(
          data.name,
        );
        if (existingSubject && existingSubject.id !== id) {
          this.logger.warn(`Subject with name "${data.name}" already exists`);
          throw new AppException(
            ErrorCodes.SUBJECT_ALREADY_EXISTS,
            new CustomExceptionSource(this.constructor.name, "updateSubject"),
          );
        }
      }

      data.updatedBy = currentUser.sub;
      const subject = await this.subjectRepository.updateSubject(id, data);
      this.logger.exit("updateSubject");
      return subject;
    } catch (error: unknown) {
      this.logger.error(
        `Error updating subject: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateSubject");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateSubject",
        this.constructor.name,
      );
    }
  }

  async deleteSubject(id: string): Promise<Subject | null> {
    this.logger.enter("deleteSubject");
    try {
      const subject = await this.subjectRepository.findById(id);
      if (!subject) {
        throw new AppException(
          ErrorCodes.SUBJECT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "deleteSubject"),
        );
      }

      await this.subjectRepository.deleteSubject(id);
      this.logger.exit("deleteSubject");
      return subject;
    } catch (error: unknown) {
      this.logger.error(
        `Error deleting subject: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("deleteSubject");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "deleteSubject",
        this.constructor.name,
      );
    }
  }

  /**
   * Assign a subject to a tutor
   */
  async assignSubjectToTutor(
    assignDto: AssignSubjectToTutorDto,
    currentUser: JwtUser,
  ): Promise<TutorSubjectResponseDto> {
    this.logger.enter("assignSubjectToTutor");

    try {
      // Validate that the user is a tutor
      const tutor = await this.userRepository.findById(assignDto.tutorId);
      if (!tutor) {
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "assignSubjectToTutor",
          ),
        );
      }

      if (tutor.type !== UserType.TUTOR) {
        throw new AppException(
          ErrorCodes.INVALID_ROLE_ASSIGNMENT,
          new CustomExceptionSource(
            this.constructor.name,
            "assignSubjectToTutor",
          ),
        );
      }

      // Validate that the subject exists
      const subject = await this.subjectRepository.findById(
        assignDto.subjectId,
      );
      if (!subject) {
        throw new AppException(
          ErrorCodes.SUBJECT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "assignSubjectToTutor",
          ),
        );
      }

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
      this.logger.exit("assignSubjectToTutor");

      return mapTutorSubjectToResponseDto(tutorSubject);
    } catch (error: unknown) {
      this.logger.error(
        `Error assigning subject to tutor: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("assignSubjectToTutor");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "assignSubjectToTutor",
        this.constructor.name,
      );
    }
  }

  /**
   * Remove a subject assignment from a tutor
   */
  async removeSubjectFromTutor(
    tutorId: string,
    subjectId: string,
  ): Promise<void> {
    this.logger.enter("removeSubjectFromTutor");

    try {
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
      this.logger.exit("removeSubjectFromTutor");
    } catch (error: unknown) {
      this.logger.error(
        `Error removing subject from tutor: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("removeSubjectFromTutor");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "removeSubjectFromTutor",
        this.constructor.name,
      );
    }
  }

  /**
   * Get all tutors assigned to a specific subject
   */
  async getTutorsBySubject(
    subjectId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<TutorSubjectListResponseDto> {
    this.logger.enter("getTutorsBySubject");

    try {
      // Validate that the subject exists
      const subject = await this.subjectRepository.findById(subjectId);
      if (!subject) {
        throw new AppException(
          ErrorCodes.SUBJECT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "getTutorsBySubject",
          ),
        );
      }

      const tutorSubjects =
        await this.tutorSubjectRepository.getTutorsBySubject(subjectId);

      // Apply pagination
      const total = tutorSubjects.length;
      const totalPages = Math.ceil(total / limit);
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = tutorSubjects.slice(startIndex, endIndex);

      const response: TutorSubjectListResponseDto = {
        data: paginatedData.map(mapTutorSubjectToResponseDto),
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      };

      this.logger.info(
        `Retrieved ${paginatedData.length} tutors for subject ${subjectId}`,
      );
      this.logger.exit("getTutorsBySubject");

      return response;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting tutors by subject: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getTutorsBySubject");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getTutorsBySubject",
        this.constructor.name,
      );
    }
  }

  /**
   * Get all subjects assigned to a specific tutor
   */
  async getSubjectsByTutor(
    tutorId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<TutorSubjectListResponseDto> {
    this.logger.enter("getSubjectsByTutor");

    try {
      // Validate that the tutor exists and is a tutor
      const tutor = await this.userRepository.findById(tutorId);
      if (!tutor) {
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "getSubjectsByTutor",
          ),
        );
      }

      if (tutor.type !== UserType.TUTOR) {
        throw new AppException(
          ErrorCodes.INVALID_ROLE_ASSIGNMENT,
          new CustomExceptionSource(
            this.constructor.name,
            "getSubjectsByTutor",
          ),
        );
      }

      const tutorSubjects =
        await this.tutorSubjectRepository.getSubjectsByTutor(tutorId);

      // Apply pagination
      const total = tutorSubjects.length;
      const totalPages = Math.ceil(total / limit);
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = tutorSubjects.slice(startIndex, endIndex);

      const response: TutorSubjectListResponseDto = {
        data: paginatedData.map(mapTutorSubjectToResponseDto),
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      };

      this.logger.info(
        `Retrieved ${paginatedData.length} subjects for tutor ${tutorId}`,
      );
      this.logger.exit("getSubjectsByTutor");

      return response;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting subjects by tutor: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getSubjectsByTutor");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getSubjectsByTutor",
        this.constructor.name,
      );
    }
  }

  /**
   * Get all tutor-subject assignments with pagination
   */
  async getAllTutorSubjectAssignments(
    page: number = 1,
    limit: number = 10,
  ): Promise<TutorSubjectListResponseDto> {
    this.logger.enter("getAllTutorSubjectAssignments");

    try {
      const tutorSubjects = await this.tutorSubjectRepository.findAll();

      // Apply pagination
      const total = tutorSubjects.length;
      const totalPages = Math.ceil(total / limit);
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = tutorSubjects.slice(startIndex, endIndex);

      const response: TutorSubjectListResponseDto = {
        data: paginatedData.map(mapTutorSubjectToResponseDto),
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      };

      this.logger.info(
        `Retrieved ${paginatedData.length} tutor-subject assignments`,
      );
      this.logger.exit("getAllTutorSubjectAssignments");

      return response;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting all tutor-subject assignments: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllTutorSubjectAssignments");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllTutorSubjectAssignments",
        this.constructor.name,
      );
    }
  }

  // Student-Subject Assignment Methods
  async assignSubjectToStudent(
    assignDto: AssignSubjectToStudentDto,
    currentUser: JwtUser,
  ): Promise<StudentSubjectResponseDto> {
    this.logger.enter("assignSubjectToStudent");
    this.logger.debug(
      `Assigning subject ${assignDto.subjectId} to student ${assignDto.studentId}`,
    );

    try {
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
      const student = await this.studentRepository.findById(
        assignDto.studentId,
      );
      if (!student) {
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "assignSubjectToStudent",
          ),
        );
      }

      // Verify subject exists
      const subject = await this.subjectRepository.findById(
        assignDto.subjectId,
      );
      if (!subject) {
        throw new AppException(
          ErrorCodes.SUBJECT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "assignSubjectToStudent",
          ),
        );
      }

      // Create the assignment
      const studentSubject = await this.studentSubjectRepository.create({
        studentId: assignDto.studentId,
        subjectId: assignDto.subjectId,
        createdBy: currentUser.sub,
        updatedBy: currentUser.sub,
      });

      this.logger.exit("assignSubjectToStudent");
      return this.mapStudentSubjectToResponseDto(studentSubject);
    } catch (error: unknown) {
      this.logger.error(
        `Error assigning subject to student: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("assignSubjectToStudent");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "assignSubjectToStudent",
        this.constructor.name,
      );
    }
  }

  async removeSubjectFromStudent(
    studentId: string,
    subjectId: string,
  ): Promise<void> {
    this.logger.enter("removeSubjectFromStudent");
    this.logger.debug(
      `Removing subject ${subjectId} from student ${studentId}`,
    );

    try {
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
      this.logger.exit("removeSubjectFromStudent");
    } catch (error: unknown) {
      this.logger.error(
        `Error removing subject from student: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("removeSubjectFromStudent");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "removeSubjectFromStudent",
        this.constructor.name,
      );
    }
  }

  async updateStudentSubjects(
    studentId: string,
    updateDto: UpdateStudentSubjectsDto,
    currentUser: JwtUser,
  ): Promise<StudentSubjectListResponseDto> {
    this.logger.enter("updateStudentSubjects");
    this.logger.debug(
      `Updating subjects for student ${studentId} with ${updateDto.subjectIds.length} subjects`,
    );

    try {
      // Verify student exists
      const student = await this.studentRepository.findById(studentId);
      if (!student) {
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "updateStudentSubjects",
          ),
        );
      }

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
      this.logger.exit("updateStudentSubjects");

      return {
        data: newAssignments.map((item) =>
          this.mapStudentSubjectToResponseDto(item),
        ),
        total: newAssignments.length,
        page: 1,
        limit: newAssignments.length,
        totalPages: 1,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error updating student subjects: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateStudentSubjects");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateStudentSubjects",
        this.constructor.name,
      );
    }
  }

  async getStudentsBySubject(
    subjectId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<StudentSubjectListResponseDto> {
    this.logger.enter("getStudentsBySubject");
    this.logger.debug(`Getting students for subject ${subjectId}`);

    try {
      const { data, total } =
        await this.studentSubjectRepository.findBySubjectId(
          subjectId,
          page,
          limit,
        );

      const totalPages = Math.ceil(total / limit);

      this.logger.exit("getStudentsBySubject");
      return {
        data: data.map((item) => this.mapStudentSubjectToResponseDto(item)),
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error getting students by subject: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getStudentsBySubject");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getStudentsBySubject",
        this.constructor.name,
      );
    }
  }

  async getSubjectsByStudent(
    studentId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<StudentSubjectListResponseDto> {
    this.logger.enter("getSubjectsByStudent");
    this.logger.debug(`Getting subjects for student ${studentId}`);

    try {
      const { data, total } =
        await this.studentSubjectRepository.findByStudentId(
          studentId,
          page,
          limit,
        );

      const totalPages = Math.ceil(total / limit);

      this.logger.exit("getSubjectsByStudent");
      return {
        data: data.map((item) => this.mapStudentSubjectToResponseDto(item)),
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error getting subjects by student: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getSubjectsByStudent");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getSubjectsByStudent",
        this.constructor.name,
      );
    }
  }

  async getAllStudentSubjectAssignments(
    page: number = 1,
    limit: number = 10,
  ): Promise<StudentSubjectListResponseDto> {
    this.logger.enter("getAllStudentSubjectAssignments");

    try {
      const { data, total } = await this.studentSubjectRepository.findAll(
        page,
        limit,
      );

      const totalPages = Math.ceil(total / limit);

      this.logger.exit("getAllStudentSubjectAssignments");
      return {
        data: data.map((item) => this.mapStudentSubjectToResponseDto(item)),
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error getting all student subject assignments: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllStudentSubjectAssignments");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllStudentSubjectAssignments",
        this.constructor.name,
      );
    }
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
}
