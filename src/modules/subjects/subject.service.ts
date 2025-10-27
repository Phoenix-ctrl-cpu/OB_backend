import { Injectable } from "@nestjs/common";
import { CustomExceptionSource } from "../../common/exception/custom-exception.types";
import { CustomLogger } from "../../common/logger/custom-logger";
import { SubjectRepository } from "./repositories/subject.repository";
import { TutorSubjectRepository } from "./repositories/tutor-subject.repository";
import { UserRepository } from "../users/repositories/user.repository";
import { Subject } from "./entities/subject.entity";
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
import { PaginatedResponseDto } from "src/common/dto/pagination.dto";
import { JwtUser } from "src/common/types/jwt-user.type";
import { AppException } from "@exception/app.exception";
import { ErrorCodes } from "@exception/error-codes";
import { PaginationConfig } from "src/common/config/pagination.config";
import { UserType } from "src/common/enums/user.enums";

@Injectable()
export class SubjectService {
  private readonly logger = CustomLogger.create(SubjectService.name);

  constructor(
    private readonly subjectRepository: SubjectRepository,
    private readonly tutorSubjectRepository: TutorSubjectRepository,
    private readonly userRepository: UserRepository,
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
      this.logger.debug(
        `Checking if subject with name "${data.name}" already exists`,
      );
      const existingSubject = await this.subjectRepository.findByName(
        data.name,
      );
      if (existingSubject) {
        this.logger.warn(`Subject with name "${data.name}" already exists`);
        throw new AppException(
          ErrorCodes.DUPLICATE_ENTRY,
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
}
