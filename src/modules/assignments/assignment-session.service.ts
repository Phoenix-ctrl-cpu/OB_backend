import { Injectable } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import { AssignmentSessionRepository } from "./repositories/assignment-session.repository";
import { AssignmentRepository } from "./repositories/assignment.repository";
import { AssignmentSession } from "./entities/assignment-session.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { JwtUser } from "@common/types/jwt-user.type";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { ErrorCodes } from "@exception/error-codes";
import { UserRepository } from "@userRepositories/user.repository";
import { PaginationConfig } from "@common/config/pagination.config";
import {
  PaginatedResponseDto,
  AssignmentSessionSearchPaginationDto,
} from "@common/dto/pagination.dto";
import {
  CreateAssignmentSessionDto,
  UpdateAssignmentSessionDto,
  AssignmentSessionResponseDto,
  mapAssignmentSessionToResponseDto,
  mapPaginatedAssignmentSessionsToResponseDto,
} from "./dto/assignment-session.dto";
import {
  calculateSessionPayment,
  getEndDateString,
} from "@utility/common.utility";
import { UserType } from "@common/enums/user.enums";

@Injectable()
export class AssignmentSessionService {
  private readonly logger = CustomLogger.create(AssignmentSessionService.name);

  constructor(
    private readonly assignmentSessionRepository: AssignmentSessionRepository,
    private readonly assignmentRepository: AssignmentRepository,
    private readonly userRepository: UserRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  async createAssignmentSession(
    createAssignmentSessionDto: CreateAssignmentSessionDto,
    currentUser: JwtUser,
  ): Promise<AssignmentSessionResponseDto> {
    this.logger.enter("createAssignmentSession");
    this.logger.debug(
      `Creating assignment session with data: ${JSON.stringify(createAssignmentSessionDto)} by user: ${currentUser.sub}`,
    );

    try {
      // Validate that the tutor exists and get tutor details
      this.logger.debug("Validating tutor existence");
      const tutor = await this.userRepository.findById(currentUser.sub);
      if (!tutor) {
        this.logger.warn(`Tutor not found with ID: ${currentUser.sub}`);
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "createAssignmentSession",
          ),
        );
      }

      // Double-check that the user is actually a tutor type in the database
      if (tutor.type !== UserType.TUTOR) {
        this.logger.warn(
          `User ${currentUser.sub} is not a tutor in database. User type: ${tutor.type}`,
        );
        throw new AppException(
          {
            ...ErrorCodes.INSUFFICIENT_PERMISSIONS,
            errorMessage: "Only tutors can create assignment sessions",
          },
          new CustomExceptionSource(
            this.constructor.name,
            "createAssignmentSession",
          ),
        );
      }

      this.logger.debug(
        `Tutor validated: ${tutor.firstName} ${tutor.lastName} (ID: ${tutor.id})`,
      );

      // Validate that the assignment exists
      this.logger.debug("Validating assignment existence");
      const assignment = await this.assignmentRepository.findById(
        createAssignmentSessionDto.assignmentId,
      );
      if (!assignment) {
        this.logger.warn(
          `Assignment not found with ID: ${createAssignmentSessionDto.assignmentId}`,
        );
        throw new AppException(
          ErrorCodes.ASSIGNMENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "createAssignmentSession",
          ),
        );
      }

      this.logger.debug(
        `Assignment validated: ${assignment.title} (ID: ${assignment.id})`,
      );

      //   // Calculate end time based on start time and duration
      const endTimeString = getEndDateString(
        createAssignmentSessionDto.startTime,
        createAssignmentSessionDto.duration,
      );

      this.logger.debug(
        `Calculated end time: ${endTimeString} (start: ${createAssignmentSessionDto.startTime}, duration: ${createAssignmentSessionDto.duration} minutes)`,
      );

      // Calculate payment based on duration and tutor rate
      let payment: number = null;
      if (assignment.tutorRate) {
        payment = calculateSessionPayment(
          createAssignmentSessionDto.duration,
          assignment.tutorRate,
        );
        this.logger.debug(
          `Calculated payment: $${payment} (${createAssignmentSessionDto.duration} minutes × $${assignment.tutorRate}/hour)`,
        );
      }

      // Create assignment session data
      const sessionData = {
        assignmentId: createAssignmentSessionDto.assignmentId,
        tutorId: currentUser.sub, // Use current logged-in user ID as tutor ID
        date: createAssignmentSessionDto.date,
        startTime: createAssignmentSessionDto.startTime,
        endTime: endTimeString,
        duration: createAssignmentSessionDto.duration,
        payment: payment,
        notes: createAssignmentSessionDto.notes,
        createdBy: currentUser.sub,
      };

      this.logger.debug(
        `Assignment session data prepared: ${JSON.stringify(sessionData)}`,
      );

      // Create the assignment session
      this.logger.debug("Calling repository to create assignment session");
      const newSession =
        await this.assignmentSessionRepository.createAssignmentSession(
          sessionData,
        );

      this.logger.debug(
        `Assignment session created successfully: ${newSession.id} (status: ${newSession.status})`,
      );

      // Map to response DTO
      const responseDto = mapAssignmentSessionToResponseDto(newSession);
      this.logger.debug(
        `Mapped assignment session to response DTO: ${JSON.stringify(responseDto)}`,
      );

      this.logger.exit("createAssignmentSession");
      return responseDto;
    } catch (error) {
      this.logger.error(`Error creating assignment session`, error);
      this.logger.exit("createAssignmentSession");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "createAssignmentSession",
        this.constructor.name,
      );
    }
  }

  async getAllAssignmentSessionsPaginated(
    queryDto: AssignmentSessionSearchPaginationDto,
  ): Promise<PaginatedResponseDto<AssignmentSessionResponseDto>> {
    this.logger.enter("getAllAssignmentSessionsPaginated");
    this.logger.debug(
      `Fetching paginated assignment sessions with params: ${JSON.stringify({
        page: queryDto.page || PaginationConfig.DEFAULT_PAGE,
        limit: queryDto.limit || PaginationConfig.DEFAULT_LIMIT,
        sortBy: queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY,
        sortOrder: queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER,
        searchParam: queryDto.searchParam || "none",
        assignmentId: queryDto.assignmentId || "none",
        createdFrom: queryDto.createdFrom || "none",
        createdTo: queryDto.createdTo || "none",
        month: queryDto.month || "none",
        sessionMonth: queryDto.sessionMonth || "none",
      })}`,
    );

    try {
      const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
      const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;
      const sortBy = queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY;
      const sortOrder =
        queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER;

      this.logger.debug("Calling repository findAndCountPaginated method");
      const [sessions, total] =
        await this.assignmentSessionRepository.findAndCountPaginated({
          page,
          limit,
          sortBy,
          sortOrder,
          searchParam: queryDto.searchParam,
          assignmentId: queryDto.assignmentId,
          createdFrom: queryDto.createdFrom,
          createdTo: queryDto.createdTo,
          month: queryDto.month,
          sessionMonth: queryDto.sessionMonth,
        });

      this.logger.debug(
        `Repository returned ${sessions.length} assignment sessions out of ${total} total`,
      );

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / limit);
      const hasNext = page < totalPages;
      const hasPrev = page > 1;

      this.logger.debug(
        `Pagination metadata: totalPages=${totalPages}, hasNext=${hasNext}, hasPrev=${hasPrev}`,
      );

      // Map to response DTO
      const responseDto = mapPaginatedAssignmentSessionsToResponseDto({
        data: sessions,
        total,
        page,
        limit,
      });

      this.logger.debug(`Mapped paginated assignment sessions to response DTO`);
      this.logger.exit("getAllAssignmentSessionsPaginated");
      return responseDto;
    } catch (error) {
      this.logger.error(`Error fetching paginated assignment sessions`, error);
      this.logger.exit("getAllAssignmentSessionsPaginated");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllAssignmentSessionsPaginated",
        this.constructor.name,
      );
    }
  }

  async getAssignmentSessionById(
    id: string,
  ): Promise<AssignmentSessionResponseDto> {
    this.logger.enter("getAssignmentSessionById");
    this.logger.debug(`Fetching assignment session with ID: ${id}`);

    try {
      this.logger.debug("Calling repository findById method");
      const session = await this.assignmentSessionRepository.findById(id);

      if (!session) {
        this.logger.warn(`Assignment session not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ASSIGNMENT_NOT_FOUND, // We can reuse this error code or create a new one
          new CustomExceptionSource(
            this.constructor.name,
            "getAssignmentSessionById",
          ),
        );
      }

      this.logger.debug(
        `Assignment session found: ${session.id} (status: ${session.status})`,
      );

      // Map to response DTO
      const responseDto = mapAssignmentSessionToResponseDto(session);
      this.logger.debug(
        `Mapped assignment session to response DTO: ${JSON.stringify(responseDto)}`,
      );

      this.logger.exit("getAssignmentSessionById");
      return responseDto;
    } catch (error) {
      this.logger.error(`Error fetching assignment session`, error);
      this.logger.exit("getAssignmentSessionById");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAssignmentSessionById",
        this.constructor.name,
      );
    }
  }

  async updateAssignmentSession(
    id: string,
    updateAssignmentSessionDto: UpdateAssignmentSessionDto,
    currentUser: JwtUser,
  ): Promise<AssignmentSessionResponseDto> {
    this.logger.enter("updateAssignmentSession");
    this.logger.debug(
      `Updating assignment session with ID: ${id} by user: ${currentUser.sub}`,
    );
    this.logger.debug(
      `Update data: ${JSON.stringify(updateAssignmentSessionDto)}`,
    );

    try {
      // Check if assignment session exists
      this.logger.debug("Checking if assignment session exists");
      const existingSession =
        await this.assignmentSessionRepository.findById(id);
      if (!existingSession) {
        this.logger.warn(`Assignment session not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ASSIGNMENT_NOT_FOUND, // We can reuse this error code or create a new one
          new CustomExceptionSource(
            this.constructor.name,
            "updateAssignmentSession",
          ),
        );
      }

      this.logger.debug(
        `Assignment session found: ${existingSession.id} (status: ${existingSession.status})`,
      );

      // Prepare update data
      const updateData: Partial<AssignmentSession> = {
        ...updateAssignmentSessionDto,
        updatedBy: currentUser.sub,
      };

      // Handle date and startTime fields
      if (updateAssignmentSessionDto.date) {
        updateData.date = updateAssignmentSessionDto.date;
      }
      if (updateAssignmentSessionDto.startTime) {
        updateData.startTime = updateAssignmentSessionDto.startTime;
      }
      if (updateAssignmentSessionDto.duration) {
        updateData.duration = updateAssignmentSessionDto.duration;
      }

      // Recalculate end time if startTime or duration is updated
      const dateToUse = updateData.date || existingSession.date;
      const startTimeToUse = updateData.startTime || existingSession.startTime;
      const durationToUse = updateData.duration || existingSession.duration;

      if (dateToUse && startTimeToUse && durationToUse) {
        const endTimeString = getEndDateString(startTimeToUse, durationToUse);
        updateData.endTime = endTimeString;
        this.logger.debug(
          `Recalculated end time: ${endTimeString} (start: ${startTimeToUse}, duration: ${durationToUse} minutes)`,
        );
      }

      // Calculate payment if duration is provided and assignment has tutor rate
      if (updateData.duration && existingSession.assignment?.tutorRate) {
        updateData.payment = calculateSessionPayment(
          updateData.duration,
          existingSession.assignment.tutorRate,
        );
        this.logger.debug(
          `Calculated payment: $${updateData.payment} (${updateData.duration} minutes × $${existingSession.assignment.tutorRate}/hour)`,
        );
      }

      this.logger.debug(`Update data prepared: ${JSON.stringify(updateData)}`);

      // Update the assignment session
      this.logger.debug("Calling repository to update assignment session");
      const updatedSession =
        await this.assignmentSessionRepository.updateAssignmentSession(
          id,
          updateData,
        );

      if (!updatedSession) {
        this.logger.error(`Failed to update assignment session with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ASSIGNMENT_UPDATE_FAILED, // We can reuse this error code or create a new one
          new CustomExceptionSource(
            this.constructor.name,
            "updateAssignmentSession",
          ),
        );
      }

      this.logger.debug(
        `Assignment session updated successfully: ${updatedSession.id} (status: ${updatedSession.status})`,
      );

      // Map to response DTO
      const responseDto = mapAssignmentSessionToResponseDto(updatedSession);
      this.logger.debug(
        `Mapped assignment session to response DTO: ${JSON.stringify(responseDto)}`,
      );

      this.logger.exit("updateAssignmentSession");
      return responseDto;
    } catch (error) {
      this.logger.error(`Error updating assignment session`, error);
      this.logger.exit("updateAssignmentSession");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateAssignmentSession",
        this.constructor.name,
      );
    }
  }

  async deleteAssignmentSession(
    id: string,
    currentUser: JwtUser,
  ): Promise<{ success: boolean }> {
    this.logger.enter("deleteAssignmentSession");
    this.logger.debug(
      `Deleting assignment session with ID: ${id} by user: ${currentUser.sub}`,
    );

    try {
      // Check if assignment session exists
      this.logger.debug("Checking if assignment session exists");
      const existingSession =
        await this.assignmentSessionRepository.findById(id);
      if (!existingSession) {
        this.logger.warn(`Assignment session not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ASSIGNMENT_NOT_FOUND, // We can reuse this error code or create a new one
          new CustomExceptionSource(
            this.constructor.name,
            "deleteAssignmentSession",
          ),
        );
      }

      this.logger.debug(
        `Assignment session found: ${existingSession.id} (status: ${existingSession.status})`,
      );

      // Delete the assignment session
      this.logger.debug("Calling repository to delete assignment session");
      const deleted =
        await this.assignmentSessionRepository.deleteAssignmentSession(
          id,
          currentUser.sub,
        );

      if (!deleted) {
        this.logger.error(`Failed to delete assignment session with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ASSIGNMENT_UPDATE_FAILED, // We can reuse this error code or create a new one
          new CustomExceptionSource(
            this.constructor.name,
            "deleteAssignmentSession",
          ),
        );
      }

      this.logger.debug(
        `Assignment session deleted successfully with ID: ${id}`,
      );
      this.logger.exit("deleteAssignmentSession");
      return { success: true };
    } catch (error) {
      this.logger.error(`Error deleting assignment session`, error);
      this.logger.exit("deleteAssignmentSession");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "deleteAssignmentSession",
        this.constructor.name,
      );
    }
  }

  async getMySessionsPaginated(
    tutorId: string,
    page: number = PaginationConfig.DEFAULT_PAGE,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
    sortBy: string = PaginationConfig.DEFAULT_SORT_BY,
    sortOrder: "ASC" | "DESC" = PaginationConfig.DEFAULT_SORT_ORDER,
    searchParam?: string,
    sessionMonth?: string,
  ): Promise<PaginatedResponseDto<AssignmentSessionResponseDto>> {
    this.logger.enter("getMySessionsPaginated");
    this.logger.debug(
      `Fetching paginated assignment sessions for tutor ${tutorId} with params: ${JSON.stringify(
        {
          page,
          limit,
          sortBy,
          sortOrder,
          searchParam: searchParam || "none",
          sessionMonth: sessionMonth || "none",
        },
      )}`,
    );

    try {
      // Validate that the tutor exists
      this.logger.debug("Validating tutor existence");
      const tutor = await this.userRepository.findById(tutorId);
      if (!tutor || tutor.type !== UserType.TUTOR) {
        this.logger.error(`Tutor not found with ID: ${tutorId}`);
        throw new AppException(
          ErrorCodes.TUTOR_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "getMySessionsPaginated",
          ),
        );
      }

      this.logger.debug("Calling repository findByTutorIdPaginated method");
      const [sessions, total] =
        await this.assignmentSessionRepository.findByTutorIdPaginated(
          tutorId,
          page,
          limit,
          sortBy,
          sortOrder,
          searchParam || undefined,
          sessionMonth || undefined,
        );

      this.logger.debug(
        `Repository returned ${sessions.length} assignment sessions out of ${total} total for tutor ${tutorId}`,
      );

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / limit);
      const hasNext = page < totalPages;
      const hasPrev = page > 1;

      this.logger.debug(
        `Pagination metadata: totalPages=${totalPages}, hasNext=${hasNext}, hasPrev=${hasPrev}`,
      );

      // Map to response DTO
      const responseDto = mapPaginatedAssignmentSessionsToResponseDto({
        data: sessions,
        total,
        page,
        limit,
      });

      this.logger.debug(`Mapped paginated assignment sessions to response DTO`);
      this.logger.exit("getMySessionsPaginated");
      return responseDto;
    } catch (error) {
      this.logger.error(
        `Error fetching paginated assignment sessions for tutor`,
        error,
      );
      this.logger.exit("getMySessionsPaginated");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getMySessionsPaginated",
        this.constructor.name,
      );
    }
  }
}
