import { Injectable, forwardRef, Inject } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import { AssignmentSessionRepository } from "./repositories/assignment-session.repository";
import { VersionRepository } from "@common/repositories/version.repository";
import { AssignmentRepository } from "./repositories/assignment.repository";
import { AssignmentSession } from "./entities/assignment-session.entity";
import { ItemType, VersionEvent } from "@common/entities/version.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { JwtUser } from "@common/types/jwt-user.type";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { ErrorCodes } from "@exception/error-codes";
import { UserRepository } from "@userRepositories/user.repository";
import { User } from "@userEntities/user.entity";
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
  SessionVersionHistoryResponseDto,
  mapSessionVersionToResponseDto,
} from "./dto/assignment-session-version.dto";
import {
  getEndDateString,
  getCurrentPSTComponents,
} from "@utility/common.utility";
import { UserType } from "@common/enums/user.enums";
import { filterAssignmentSessionsListByRole } from "./utils/assignment-session-fields.util";
import { AssignmentService } from "./assignment.service";
import { EmailService } from "../email/email.service";
import { Assignment } from "./entities/assignment.entity";
import {
  LateSessionCoachNotificationEmailData,
  LateSessionAdminNotificationEmailData,
} from "../email/templates/lateSessionNotification.template";
import { SessionEditNotificationEmailData } from "../email/templates/sessionEditNotification.template";
import { AppConfig } from "src/app.config";
import {
  formatDuration,
  formatDateToPST,
  formatDateTimeToPST,
  convertPSTTimeToUTC,
  convertUTCTimeToPST,
} from "@utility/time.utility";

@Injectable()
export class AssignmentSessionService {
  private readonly logger = CustomLogger.create(AssignmentSessionService.name);

  constructor(
    private readonly assignmentSessionRepository: AssignmentSessionRepository,
    private readonly versionRepository: VersionRepository,
    private readonly assignmentRepository: AssignmentRepository,
    private readonly userRepository: UserRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
    @Inject(forwardRef(() => AssignmentService))
    private readonly assignmentService: AssignmentService,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Helper method to validate tutor existence and type
   */
  private async validateTutor(
    tutorId: string,
    methodName: string,
  ): Promise<void> {
    this.logger.debug("Validating tutor existence");
    const tutor = await this.userRepository.findById(tutorId);

    if (!tutor) {
      this.logger.warn(`Tutor not found with ID: ${tutorId}`);
      throw new AppException(
        ErrorCodes.USER_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }

    if (tutor.type !== UserType.TUTOR) {
      this.logger.warn(
        `User ${tutorId} is not a tutor in database. User type: ${tutor.type}`,
      );
      throw new AppException(
        {
          ...ErrorCodes.INSUFFICIENT_PERMISSIONS,
          errorMessage: "Only tutors can create assignment sessions",
        },
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }

    this.logger.debug(
      `Tutor validated: ${tutor.firstName} ${tutor.lastName} (ID: ${tutor.id})`,
    );
  }

  /**
   * Check if session was logged late and send notifications
   */
  private async checkAndNotifyLateSessionLogging(
    session: AssignmentSession,
    assignment: Assignment,
  ): Promise<void> {
    try {
      this.logger.debug(
        `Checking for late session logging - Session: ${session.id}`,
      );

      const timeDiffHours = this.calculateSessionLateness(session);
      const lateSessionLoggingHours = Number(
        AppConfig.get("LATE_SESSION_LOGGING_HOURS") || 24,
      );

      if (timeDiffHours >= lateSessionLoggingHours) {
        await this.sendLateSessionNotifications(
          session,
          assignment,
          timeDiffHours,
          lateSessionLoggingHours,
        );
      } else {
        this.logger.debug(
          `Session logged within acceptable timeframe (${timeDiffHours.toFixed(2)} hours)`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Error checking late session logging for session ${session.id}`,
        error,
      );
      // Don't throw - this shouldn't prevent session creation
    }
  }

  /**
   * Calculate how many hours late a session was logged
   */
  private calculateSessionLateness(session: AssignmentSession): number {
    // Convert UTC time from database to PST for calculation
    // Date is already in PST, only time needs conversion
    const sessionDateStr =
      session.date instanceof Date
        ? session.date.toISOString().split("T")[0]
        : String(session.date).split("T")[0];
    const { pstTime } = convertUTCTimeToPST(sessionDateStr, session.startTime);

    const [startHours, startMinutes] = pstTime.split(":").map(Number);

    // Get current time in PST timezone
    const currentPST = getCurrentPSTComponents();

    // Create session completion time in PST
    // Extract session date components (date is already in PST)
    const [sessionYear, sessionMonth, sessionDay] = sessionDateStr
      .split("-")
      .map(Number);

    // Calculate session end time in PST
    const endHours = Math.floor(
      (startHours * 60 + startMinutes + session.duration) / 60,
    );
    const endMinutes = (startHours * 60 + startMinutes + session.duration) % 60;

    // Create current time as minutes since midnight
    const currentTotalMinutes = currentPST.hour * 60 + currentPST.minute;

    // Create session end time as minutes since midnight
    const sessionEndTotalMinutes = endHours * 60 + endMinutes;

    // Calculate date difference in days
    const currentDate = new Date(
      currentPST.year,
      currentPST.month - 1,
      currentPST.day,
    );
    const sessionDateOnly = new Date(sessionYear, sessionMonth - 1, sessionDay);
    const daysDifference = Math.floor(
      (currentDate.getTime() - sessionDateOnly.getTime()) /
        (1000 * 60 * 60 * 24),
    );

    // Calculate total time difference in hours
    let timeDiffHours =
      daysDifference * 24 + (currentTotalMinutes - sessionEndTotalMinutes) / 60;

    // If session ends after midnight, adjust accordingly
    if (endHours >= 24) {
      timeDiffHours -= 24;
    }

    this.logger.debug(
      `Session (PST): ${sessionYear}-${String(sessionMonth).padStart(2, "0")}-${String(sessionDay).padStart(2, "0")} ${pstTime} (${session.duration}min), Current PST: ${currentPST.year}-${String(currentPST.month).padStart(2, "0")}-${String(currentPST.day).padStart(2, "0")} ${String(currentPST.hour).padStart(2, "0")}:${String(currentPST.minute).padStart(2, "0")}, Diff: ${timeDiffHours.toFixed(2)} hours`,
    );

    return timeDiffHours;
  }

  /**
   * Extract student names from assignment
   */
  private extractStudentNames(assignment: Assignment): string {
    const studentNames: string[] = [];

    if (assignment.students) {
      for (const assignmentStudent of assignment.students) {
        if (assignmentStudent.student) {
          const studentName =
            `${assignmentStudent.student.firstName} ${assignmentStudent.student.lastName}`.trim();
          studentNames.push(studentName);
        }
      }
    }

    return studentNames.length > 0
      ? studentNames.join(", ")
      : "Unknown Student";
  }

  /**
   * Extract subject names from assignment
   */
  private extractSubjectNames(assignment: Assignment): string {
    const subjectNames: string[] = [];

    if (assignment.subjects) {
      for (const assignmentSubject of assignment.subjects) {
        if (assignmentSubject.subject) {
          subjectNames.push(assignmentSubject.subject.name);
        }
      }
    }

    return subjectNames.length > 0
      ? subjectNames.join(", ")
      : "Unknown Subject";
  }

  /**
   * Validate that assignment has required data for notifications
   */
  private validateAssignmentData(
    assignment: Assignment,
    studentName: string,
    subjectName: string,
  ): boolean {
    if (studentName === "Unknown Student") {
      this.logger.warn(`No students found for assignment ${assignment.id}`);
      return false;
    }

    if (subjectName === "Unknown Subject") {
      this.logger.warn(`No subjects found for assignment ${assignment.id}`);
      return false;
    }

    return true;
  }

  /**
   * Send late session notifications to coach and admin
   */
  private async sendLateSessionNotifications(
    session: AssignmentSession,
    assignment: Assignment,
    timeDiffHours: number,
    lateSessionLoggingHours: number,
  ): Promise<void> {
    this.logger.debug(
      `Session logged late - sending notifications (${timeDiffHours.toFixed(2)} hours late)`,
    );

    const tutor = await this.userRepository.findById(session.tutorId);
    if (!tutor) {
      this.logger.warn(`Tutor not found for session ${session.id}`);
      return;
    }

    const studentName = this.extractStudentNames(assignment);
    const subjectName = this.extractSubjectNames(assignment);

    if (!this.validateAssignmentData(assignment, studentName, subjectName)) {
      return;
    }

    const { coachData, adminData } = this.prepareNotificationData(
      session,
      tutor,
      studentName,
      subjectName,
      timeDiffHours,
      lateSessionLoggingHours,
    );

    try {
      await this.emailService.sendLateSessionNotificationEmails(
        tutor.email,
        coachData,
        adminData,
      );

      this.logger.debug(
        `Late session notification emails sent successfully for session ${session.id}`,
      );
    } catch (emailError) {
      this.logger.error(
        `Failed to send late session notification emails for session ${session.id}`,
        emailError,
      );
      // Don't throw - email failure shouldn't prevent session creation
    }
  }

  /**
   * Convert 24-hour time format (HH:MM) to 12-hour AM/PM format
   * @param time Time string in HH:MM format (e.g., "13:00")
   * @returns Time string in 12-hour format (e.g., "01:00 PM")
   */
  private convertTo12Hour(time: string): string {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const hour = Number.parseInt(hours);
    const period = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12; // Convert 0 to 12 for midnight

    return `${String(hour12).padStart(2, "0")}:${minutes} ${period}`;
  }

  /**
   * Format date and time for admin notification
   * @param date Date object
   * @param timeString Time string in HH:MM format (24-hour)
   * @returns Formatted string: MM/DD/YYYY HH:MM PM/AM
   */
  private formatDateTimeForAdmin(
    date: Date | string,
    timeString: string,
  ): string {
    const dateStr = formatDateToPST(date);
    const time12Hour = this.convertTo12Hour(timeString);
    return `${dateStr} ${time12Hour}`;
  }

  /**
   * Prepare notification data for coach and admin emails
   */
  private prepareNotificationData(
    session: AssignmentSession,
    tutor: User,
    studentName: string,
    subjectName: string,
    timeDiffHours: number,
    lateSessionLoggingHours: number,
  ): {
    coachData: LateSessionCoachNotificationEmailData;
    adminData: LateSessionAdminNotificationEmailData;
  } {
    const sessionDate = new Date(session.date);
    const currentTime = new Date();
    const daysLate = Math.floor(timeDiffHours / 24);
    const hoursLate = Math.floor(timeDiffHours % 24);

    // Convert UTC time to PST for email display
    const sessionDateStr =
      session.date instanceof Date
        ? session.date.toISOString().split("T")[0]
        : String(session.date).split("T")[0];
    const { pstTime: sessionTimePST } = convertUTCTimeToPST(
      sessionDateStr,
      session.startTime,
    );

    // Calculate end time in PST
    const endTimeStringPST = getEndDateString(sessionTimePST, session.duration);

    // Format session date with start and end time: MM/DD/YYYY HH:MM PM/AM - HH:MM PM/AM
    const startTime12Hour = this.convertTo12Hour(sessionTimePST);
    const endTime12Hour = this.convertTo12Hour(endTimeStringPST);
    const sessionDateFormatted = `${formatDateToPST(sessionDate)} ${startTime12Hour} - ${endTime12Hour}`;

    // Format submission date with time: MM/DD/YYYY HH:MM PM/AM
    const currentPST = getCurrentPSTComponents();
    const submissionTimeString = `${String(currentPST.hour).padStart(2, "0")}:${String(currentPST.minute).padStart(2, "0")}`;
    const submissionDateFormatted = this.formatDateTimeForAdmin(
      currentTime,
      submissionTimeString,
    );

    const coachData: LateSessionCoachNotificationEmailData = {
      coachName: `${tutor.firstName} ${tutor.lastName}`,
      studentName: studentName,
      sessionDate: formatDateToPST(sessionDate),
      sessionTime: sessionTimePST, // Converted from UTC to PST
      daysLate,
      hoursLate,
      defaultValidationHours: lateSessionLoggingHours,
    };

    const adminData: LateSessionAdminNotificationEmailData = {
      coachName: `${tutor.firstName} ${tutor.lastName}`,
      studentName: studentName,
      subjectName: subjectName,
      sessionDate: sessionDateFormatted,
      submissionDate: submissionDateFormatted,
      daysLate,
      hoursLate,
    };

    return { coachData, adminData };
  }

  /**
   * Helper method to extract unique assignment IDs from sessions and generate titles
   */
  private async generateTitlesForSessions(
    sessions: AssignmentSession[],
  ): Promise<Record<string, string>> {
    const assignmentIds = [
      ...new Set(sessions.map((session) => session.assignmentId)),
    ];
    this.logger.debug(
      `Extracted ${assignmentIds.length} unique assignment IDs for title generation`,
    );
    console.log("$$$$$$$$$$$$$$ before generateAssignmentTitles function", new Date().toISOString());
    const titles =
      await this.assignmentService.generateAssignmentTitles(assignmentIds);
      console.log("$$$$$$$$$$$$$$ after generateAssignmentTitles function", new Date().toISOString());

    this.logger.debug(
      `Generated titles for ${Object.keys(titles).length} assignments`,
    );

    return titles;
  }

  /**
   * Helper method to enrich session DTOs with generated assignment titles
   */
  private enrichSessionsWithTitles(
    sessionDtos: AssignmentSessionResponseDto[],
    titles: Record<string, string>,
  ): AssignmentSessionResponseDto[] {
    return sessionDtos.map((sessionDto) => {
      if (sessionDto.assignment && titles[sessionDto.assignmentId]) {
        sessionDto.assignment.title = titles[sessionDto.assignmentId];
      }
      return sessionDto;
    });
  }

  /**
   * Helper method to generate titles and enrich a single session DTO
   */
  private async enrichSingleSessionWithTitle(
    session: AssignmentSession,
    sessionDto: AssignmentSessionResponseDto,
  ): Promise<AssignmentSessionResponseDto> {
    if (sessionDto.assignment && session.assignmentId) {
      this.logger.debug("Generating title for assignment");
      const titles = await this.generateTitlesForSessions([session]);
      const enrichedDtos = this.enrichSessionsWithTitles([sessionDto], titles);
      this.logger.debug("Successfully assigned generated title");
      return enrichedDtos[0];
    }
    return sessionDto;
  }

  /**
   * Helper method to check if a session exists and return it, or throw an error
   */
  private async findSessionOrThrow(
    id: string,
    methodName: string,
  ): Promise<AssignmentSession> {
    this.logger.debug(`Calling repository findById method for session: ${id}`);
    const session = await this.assignmentSessionRepository.findById(id);

    if (!session) {
      this.logger.warn(`Assignment session not found with ID: ${id}`);
      throw new AppException(
        ErrorCodes.SESSION_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, methodName),
      );
    }

    this.logger.debug(
      `Assignment session found: ${session.id} (status: ${session.status})`,
    );
    return session;
  }

  /**
   * Normalize time string to HH:MM format for comparison
   * Handles both HH:MM and HH:MM:SS formats
   */
  private normalizeTimeForComparison(timeString: string): string {
    if (!timeString) return "";
    // Extract HH:MM from HH:MM or HH:MM:SS format
    const parts = timeString.split(":");
    if (parts.length >= 2) {
      return `${parts[0]}:${parts[1]}`;
    }
    return timeString;
  }

  /**
   * Check if session key fields have changed (date, time, or duration)
   */
  private hasSessionKeyFieldsChanged(
    existingSession: AssignmentSession,
    updateData: Partial<AssignmentSession>,
  ): boolean {
    const dateChanged =
      updateData.date &&
      new Date(updateData.date).toDateString() !==
        new Date(existingSession.date).toDateString();

    // Normalize both times to HH:MM format before comparing
    const startTimeChanged =
      updateData.startTime &&
      this.normalizeTimeForComparison(updateData.startTime) !==
        this.normalizeTimeForComparison(existingSession.startTime);

    const durationChanged =
      updateData.duration !== undefined &&
      updateData.duration !== existingSession.duration;

    return dateChanged || startTimeChanged || durationChanged;
  }

  /**
   * Send session edit notification email to admin
   */
  private async sendSessionEditNotification(
    existingSession: AssignmentSession,
    updatedSession: AssignmentSession,
  ): Promise<void> {
    this.logger.debug(
      "Preparing to send session edit notification email to admin",
    );

    try {
      const adminEmail = AppConfig.get("ADMIN_EMAIL");
      if (!adminEmail) {
        this.logger.warn(
          "ADMIN_EMAIL is not configured; skipping session edit notification email.",
        );
        return;
      }

      // Get coach name
      const tutor = await this.userRepository.findById(existingSession.tutorId);
      const coachName = tutor
        ? `${tutor.firstName} ${tutor.lastName}`
        : "Unknown Coach";

      // Get assignment details
      const assignment = await this.assignmentRepository.findById(
        existingSession.assignmentId,
      );

      if (!assignment) {
        this.logger.warn(
          `Assignment not found for session ${existingSession.id}`,
        );
        return;
      }

      const assignmentNumber = assignment.pId || "N/A";
      const titles = await this.assignmentService.generateAssignmentTitles([
        assignment.id,
      ]);
      const assignmentName = titles[assignment.id] || "N/A";

      // Get student names
      const studentName = this.extractStudentNames(assignment);

      // Prepare previous and updated values
      const previousSessionDate = this.formatSessionDate(existingSession.date);

      // Convert UTC times to PST for email display
      const existingDateStr =
        existingSession.date instanceof Date
          ? existingSession.date.toISOString().split("T")[0]
          : String(existingSession.date).split("T")[0];
      const { pstTime: previousTimePST } = convertUTCTimeToPST(
        existingDateStr,
        existingSession.startTime,
      );
      const previousSessionTime = previousTimePST || "N/A";
      const previousSessionDuration = formatDuration(
        existingSession.duration || 0,
      );

      const updatedSessionDate = this.formatSessionDate(updatedSession.date);

      const updatedDateStr =
        updatedSession.date instanceof Date
          ? updatedSession.date.toISOString().split("T")[0]
          : String(updatedSession.date).split("T")[0];
      const { pstTime: updatedTimePST } = convertUTCTimeToPST(
        updatedDateStr,
        updatedSession.startTime,
      );
      const updatedSessionTime = updatedTimePST || "N/A";
      const updatedSessionDuration = formatDuration(
        updatedSession.duration || 0,
      );

      const editDateTime = formatDateTimeToPST(new Date());

      const emailData: SessionEditNotificationEmailData = {
        coachName,
        assignmentNumber: assignmentNumber.toString(),
        assignmentName,
        editDateTime,
        studentName,
        previousSessionDate,
        previousSessionTime,
        previousSessionDuration,
        updatedSessionDate,
        updatedSessionTime,
        updatedSessionDuration,
      };

      await this.emailService.sendSessionEditNotificationEmail(emailData);

      this.logger.debug(
        "Session edit notification email sent successfully to admin",
      );
    } catch (emailError: unknown) {
      this.logger.error(
        `Failed to send session edit notification email: ${(emailError as Error).message}`,
        emailError,
      );
      // Don't throw - email failure shouldn't prevent session update
    }
  }

  /**
   * Helper method to calculate pagination metadata
   */
  private calculatePaginationMetadata(
    total: number,
    page: number,
    limit: number,
  ): { totalPages: number; hasNext: boolean; hasPrev: boolean } {
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;
    return { totalPages, hasNext, hasPrev };
  }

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
      await this.validateTutor(currentUser.sub, "createAssignmentSession");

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

      // Convert PST date and time to UTC before storing
      // Convert PST times to UTC (keep date in PST)
      this.logger.debug(
        `Converting PST time to UTC - Input: ${createAssignmentSessionDto.date} ${createAssignmentSessionDto.startTime}`,
      );
      const { date: sessionDate, utcTime: startUtcTime } = convertPSTTimeToUTC(
        createAssignmentSessionDto.date,
        createAssignmentSessionDto.startTime,
      );
      this.logger.debug(
        `Converted start time to UTC: ${startUtcTime} (date ${sessionDate} unchanged)`,
      );

      // Calculate end time in PST first, then convert to UTC
      const endTimeStringPST = getEndDateString(
        createAssignmentSessionDto.startTime,
        createAssignmentSessionDto.duration,
      );

      // Convert end time to UTC (using same date)
      const { utcTime: endUtcTime } = convertPSTTimeToUTC(
        createAssignmentSessionDto.date,
        endTimeStringPST,
      );
      this.logger.debug(`Converted end time to UTC: ${endUtcTime}`);

      // Note: clientPayment and tutorPayment are now calculated dynamically in the response mapping
      // based on duration and assignment rates

      // Create assignment session data with UTC times (date stays in PST)
      const sessionData = {
        assignmentId: createAssignmentSessionDto.assignmentId,
        tutorId: currentUser.sub, // Use current logged-in user ID as tutor ID
        date: new Date(sessionDate), // Store date in PST
        startTime: startUtcTime, // Store UTC start time
        endTime: endUtcTime, // Store UTC end time
        duration: createAssignmentSessionDto.duration,
        clientPayment: assignment.clientRate,
        tutorPayment: assignment.tutorRate,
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

      // Check for late session logging (48+ hours after session completion)
      await this.checkAndNotifyLateSessionLogging(newSession, assignment);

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
    currentUser: JwtUser,
  ): Promise<PaginatedResponseDto<AssignmentSessionResponseDto>> {
    console.log("$$$$$$$$$$$$$$ start function", new Date().toISOString());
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
        userType: currentUser.type,
      })}`,
    );

    try {
      const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
      const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

      let sessions: AssignmentSession[];
      let total: number;

      // If user is a tutor, only return sessions for that tutor
      // If user is Admin, Reader, or Connect, return all sessions
      if (currentUser.type === UserType.TUTOR) {
        this.logger.debug(
          `User is a tutor, calling repository findByTutorIdPaginated method for tutor ID: ${currentUser.sub}`,
        );
        [sessions, total] =
          await this.assignmentSessionRepository.findByTutorIdPaginated(
            currentUser.sub,
            queryDto,
          );
      } else {
        this.logger.debug(
          `User is ${currentUser.type}, calling repository findAndCountPaginated method to get all sessions`,
        );
        console.log("$$$$$$$$$$$$$$ before findAndCountPaginated function", new Date().toISOString());
        [sessions, total] =
          await this.assignmentSessionRepository.findAndCountPaginated(
            queryDto,
          );
          console.log("$$$$$$$$$$$$$$ after findAndCountPaginated function", new Date().toISOString());
      }

      this.logger.debug(
        `Repository returned ${sessions.length} assignment sessions out of ${total} total`,
      );

      // Generate assignment titles
      console.log("$$$$$$$$$$$$$$ before generateTitlesForSessions function", new Date().toISOString());
      const titles = await this.generateTitlesForSessions(sessions);
      console.log("$$$$$$$$$$$$$$ after generateTitlesForSessions function", new Date().toISOString());

      // Calculate pagination metadata
      console.log("$$$$$$$$$$$$$$ before calculatePaginationMetadata function", new Date().toISOString());
      const { totalPages, hasNext, hasPrev } = this.calculatePaginationMetadata(
        total,
        page,
        limit,
      );
      console.log("$$$$$$$$$$$$$$ after calculatePaginationMetadata function", new Date().toISOString());
      this.logger.debug(
        `Pagination metadata: totalPages=${totalPages}, hasNext=${hasNext}, hasPrev=${hasPrev}`,
      );

      // Map to response DTO
      console.log("$$$$$$$$$$$$$$ before mapPaginatedAssignmentSessionsToResponseDto function", new Date().toISOString());
      const responseDto = mapPaginatedAssignmentSessionsToResponseDto({
        data: filterAssignmentSessionsListByRole(
          sessions,
          currentUser.type as UserType,
        ) as AssignmentSession[],
        total,
        page,
        limit,
      });
      console.log("$$$$$$$$$$$$$$ after mapPaginatedAssignmentSessionsToResponseDto function", new Date().toISOString());

      // Add generated titles to the response
      console.log("$$$$$$$$$$$$$$ before enrichSessionsWithTitles function", new Date().toISOString());
      responseDto.data = this.enrichSessionsWithTitles(
        responseDto.data,
        titles,
      );
      console.log("$$$$$$$$$$$$$$ after enrichSessionsWithTitles function", new Date().toISOString());
      console.log("$$$$$$$$$$$$$$ end function", new Date().toISOString());
      this.logger.debug(
        `Mapped paginated assignment sessions to response DTO with generated titles`,
      );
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
    currentUser: JwtUser,
  ): Promise<AssignmentSessionResponseDto> {
    this.logger.enter("getAssignmentSessionById");
    this.logger.debug(
      `Fetching assignment session with ID: ${id} for user type: ${currentUser.type}`,
    );

    try {
      const session = await this.findSessionOrThrow(
        id,
        "getAssignmentSessionById",
      );

      // Map to response DTO
      let responseDto = mapAssignmentSessionToResponseDto(session);

      // Generate and assign title to the assignment if present
      responseDto = await this.enrichSingleSessionWithTitle(
        session,
        responseDto,
      );

      // Filter response based on user role
      this.logger.debug(
        `Applying role-based filtering for user type: ${currentUser.type}`,
      );
      const filteredSession = filterAssignmentSessionsListByRole(
        [session],
        currentUser.type as UserType,
      )[0];

      // Map the filtered session to response DTO
      responseDto = mapAssignmentSessionToResponseDto(
        filteredSession as AssignmentSession,
      );

      // Re-apply title if needed (filtering might have removed some fields)
      responseDto = await this.enrichSingleSessionWithTitle(
        session,
        responseDto,
      );

      this.logger.debug(
        `Mapped and filtered assignment session to response DTO`,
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

  /**
   * Helper method to create a version record from an existing session
   */
  private async createSessionVersion(
    existingSession: AssignmentSession,
    updatedBy: string,
    event: string,
  ): Promise<void> {
    this.logger.enter("createSessionVersion");
    this.logger.debug(
      `Creating version record for session: ${existingSession.id} with event: ${event}`,
    );

    try {
      // Helper function to format date to YYYY-MM-DD
      const formatDate = (date: string | Date | null): string | null => {
        if (!date) return null;
        if (typeof date === "string") {
          // If it's already a string, check if it's in correct format
          if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return date;
          }
          // Try to parse it as a date
          const parsed = new Date(date);
          if (!Number.isNaN(parsed.getTime())) {
            return parsed.toISOString().split("T")[0];
          }
          return date;
        }
        // If it's a Date object, format it
        return date.toISOString().split("T")[0];
      };

      // Create the version record with session data stored as JSON object
      const sessionObject = {
        sessionId: existingSession.id,
        assignmentId: existingSession.assignmentId,
        tutorId: existingSession.tutorId,
        date: formatDate(existingSession.date),
        startTime: existingSession.startTime
          ? String(existingSession.startTime).substring(0, 8)
          : null,
        endTime: existingSession.endTime
          ? String(existingSession.endTime).substring(0, 8)
          : null,
        duration: existingSession.duration || null,
        clientPayment: existingSession.clientPayment || null,
        tutorPayment: existingSession.tutorPayment || null,
        status: existingSession.status,
        notes: existingSession.notes || null,
        isDeleted: existingSession.isDeleted,
        createdAt: existingSession.createdAt,
        updatedAt: existingSession.updatedAt,
        createdBy: existingSession.createdBy,
        updatedBy: existingSession.updatedBy,
      };

      await this.versionRepository.createVersion({
        itemType: ItemType.ASSIGNMENT_SESSION,
        itemId: existingSession.id,
        event,
        object: sessionObject,
        createdBy: updatedBy,
      });

      this.logger.debug(
        `Version created successfully for session ${existingSession.id} with event ${event}`,
      );
      this.logger.exit("createSessionVersion");
    } catch (error) {
      this.logger.error(
        `Error creating session version for session ${existingSession.id}`,
        error,
      );
      this.logger.exit("createSessionVersion");
      throw error;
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

      // Create a version record of the current state before updating
      this.logger.debug("Creating version record before updating");
      await this.createSessionVersion(
        existingSession,
        currentUser.sub,
        VersionEvent.UPDATE,
      );
      this.logger.debug("Version record created successfully");

      // Prepare update data
      // Exclude date from spread since it needs to be converted from string to Date
      const { date, startTime, ...restUpdateData } = updateAssignmentSessionDto;
      const updateData: Partial<AssignmentSession> = {
        ...restUpdateData,
        updatedBy: currentUser.sub,
      };

      // Convert PST time to UTC for startTime if provided (date is not converted)
      if (date && startTime) {
        // Both date and time provided
        this.logger.debug(
          `Converting PST time to UTC - Update input: ${date} ${startTime}`,
        );
        updateData.date = new Date(date); // Keep date as-is (PST)
        const { utcTime } = convertPSTTimeToUTC(date, startTime);
        updateData.startTime = utcTime;
        this.logger.debug(
          `Converted time to UTC: ${utcTime} (date ${date} unchanged)`,
        );
      } else if (date) {
        // Only date provided - keep time unchanged
        updateData.date = new Date(date);
        this.logger.debug(`Updated date to: ${date} (time unchanged)`);
      } else if (startTime) {
        // Only startTime provided - convert using existing date
        const existingDateStr =
          existingSession.date instanceof Date
            ? existingSession.date.toISOString().split("T")[0]
            : String(existingSession.date).split("T")[0];
        this.logger.debug(
          `Converting PST time to UTC - Using existing date: ${existingDateStr} ${startTime}`,
        );
        const { utcTime } = convertPSTTimeToUTC(existingDateStr, startTime);
        updateData.startTime = utcTime;
        this.logger.debug(
          `Converted time to UTC: ${utcTime} (using existing date ${existingDateStr})`,
        );
      }

      // Recalculate end time if startTime or duration is updated
      const dateToUse = updateData.date || existingSession.date;
      const startTimeToUse = updateData.startTime || existingSession.startTime;
      const durationToUse = updateData.duration ?? existingSession.duration;

      if (dateToUse && startTimeToUse && durationToUse) {
        // Convert UTC time back to PST for calculation
        const dateStr =
          dateToUse instanceof Date
            ? dateToUse.toISOString().split("T")[0]
            : String(dateToUse).split("T")[0];
        const { pstTime } = convertUTCTimeToPST(dateStr, startTimeToUse);

        // Calculate end time in PST
        const endTimeStringPST = getEndDateString(pstTime, durationToUse);

        // Convert end time to UTC (using same date)
        const { utcTime: endUtcTime } = convertPSTTimeToUTC(
          dateStr,
          endTimeStringPST,
        );
        updateData.endTime = endUtcTime;
        this.logger.debug(
          `Recalculated end time in UTC: ${endUtcTime} (start PST: ${pstTime}, duration: ${durationToUse} minutes)`,
        );
      }

      // Note: clientPayment and tutorPayment are now calculated dynamically in the response mapping
      // No need to calculate and store them here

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

      // Check if key fields changed and send notification (only if updated by tutor)
      if (
        currentUser.type === UserType.TUTOR &&
        this.hasSessionKeyFieldsChanged(existingSession, updateData)
      ) {
        this.logger.debug(
          "Session key fields changed by tutor, sending notification",
        );
        await this.sendSessionEditNotification(existingSession, updatedSession);
      } else if (
        currentUser.type !== UserType.TUTOR &&
        this.hasSessionKeyFieldsChanged(existingSession, updateData)
      ) {
        this.logger.debug(
          "Session key fields changed by admin/non-tutor, skipping notification",
        );
      }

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

  /**
   * Get version history for a specific session
   */
  async getSessionVersionHistory(
    sessionId: string,
  ): Promise<SessionVersionHistoryResponseDto> {
    this.logger.enter("getSessionVersionHistory");
    this.logger.debug(`Getting version history for session ID: ${sessionId}`);

    try {
      // Check if the session exists
      await this.findSessionOrThrow(sessionId, "getSessionVersionHistory");

      // Get all versions for this session
      const versions =
        await this.versionRepository.findVersionsBySessionId(sessionId);

      this.logger.debug(
        `Found ${versions.length} versions for session ${sessionId}`,
      );

      // Map versions to response DTOs
      const versionDtos = versions.map(mapSessionVersionToResponseDto);

      const response: SessionVersionHistoryResponseDto = {
        sessionId,
        totalVersions: versions.length,
        versions: versionDtos,
      };

      this.logger.exit("getSessionVersionHistory");
      return response;
    } catch (error) {
      this.logger.error(
        `Error getting version history for session ${sessionId}`,
        error,
      );
      this.logger.exit("getSessionVersionHistory");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getSessionVersionHistory",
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
      // Check if assignment session exists and validate
      const existingSession = await this.validateSessionForDeletion(id);

      // Create version record before deletion
      await this.createSessionVersionForDeletion(
        existingSession,
        currentUser.sub,
      );

      // Perform the actual deletion
      await this.performSessionDeletion(id, currentUser.sub);

      // Send notification email
      await this.sendSessionDeletionNotification(existingSession);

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

  /**
   * Validate session exists for deletion
   */
  private async validateSessionForDeletion(
    id: string,
  ): Promise<AssignmentSession> {
    this.logger.debug("Checking if assignment session exists");
    const existingSession =
      await this.assignmentSessionRepository.findSessionWithAssignmentDetails(
        id,
      );

    if (!existingSession) {
      this.logger.warn(`Assignment session not found with ID: ${id}`);
      throw new AppException(
        ErrorCodes.ASSIGNMENT_NOT_FOUND,
        new CustomExceptionSource(
          this.constructor.name,
          "deleteAssignmentSession",
        ),
      );
    }

    this.logger.debug(
      `Assignment session found: ${existingSession.id} (status: ${existingSession.status})`,
    );
    return existingSession;
  }

  /**
   * Create version record before deletion
   */
  private async createSessionVersionForDeletion(
    existingSession: AssignmentSession,
    userId: string,
  ): Promise<void> {
    this.logger.debug("Creating version record before deleting");
    await this.createSessionVersion(
      existingSession,
      userId,
      VersionEvent.DESTROY,
    );
    this.logger.debug("Version record created successfully");
  }

  /**
   * Perform the actual session deletion
   */
  private async performSessionDeletion(
    id: string,
    userId: string,
  ): Promise<void> {
    this.logger.debug("Calling repository to delete assignment session");
    const deleted =
      await this.assignmentSessionRepository.deleteAssignmentSession(
        id,
        userId,
      );

    if (!deleted) {
      this.logger.error(`Failed to delete assignment session with ID: ${id}`);
      throw new AppException(
        ErrorCodes.ASSIGNMENT_UPDATE_FAILED,
        new CustomExceptionSource(
          this.constructor.name,
          "deleteAssignmentSession",
        ),
      );
    }
  }

  /**
   * Extract coach name from session
   */
  private extractCoachNameFromSession(
    existingSession: AssignmentSession,
  ): string {
    return existingSession.tutor
      ? `${existingSession.tutor.firstName} ${existingSession.tutor.lastName}`.trim()
      : "Unknown Coach";
  }

  /**
   * Extract student names from session assignment
   */
  private extractStudentNamesFromSession(
    existingSession: AssignmentSession,
  ): string {
    const studentNames: string[] = [];

    if (existingSession.assignment?.students) {
      for (const assignmentStudent of existingSession.assignment.students) {
        if (assignmentStudent.student) {
          const studentName =
            `${assignmentStudent.student.firstName} ${assignmentStudent.student.lastName}`.trim();
          studentNames.push(studentName);
        }
      }
    }

    return studentNames.length > 0
      ? studentNames.join(", ")
      : "Unknown Student";
  }

  /**
   * Extract subject names from session assignment
   */
  private extractSubjectNamesFromSession(
    existingSession: AssignmentSession,
  ): string {
    if (
      existingSession.assignment?.subjects &&
      existingSession.assignment.subjects.length > 0
    ) {
      const subjectNames = existingSession.assignment.subjects
        .filter((assignmentSubject) => assignmentSubject.subject)
        .map((assignmentSubject) => assignmentSubject.subject.name);
      return subjectNames.length > 0
        ? subjectNames.join(", ")
        : "Unknown Subject";
    }
    return "Unknown Subject";
  }

  /**
   * Format session date for display in PST timezone
   */
  private formatSessionDate(date: Date | string | null): string {
    return date ? formatDateToPST(date) : "Unknown Date";
  }

  /**
   * Send session deletion notification email
   */
  private async sendSessionDeletionNotification(
    existingSession: AssignmentSession,
  ): Promise<void> {
    this.logger.debug(
      "Preparing to send session deletion notification email to admin",
    );

    try {
      const adminEmail = AppConfig.get("ADMIN_EMAIL");
      if (!adminEmail) {
        this.logger.warn(
          "ADMIN_EMAIL is not configured; skipping session deletion notification email.",
        );
        return;
      }

      const coachName = this.extractCoachNameFromSession(existingSession);
      const studentName = this.extractStudentNamesFromSession(existingSession);
      const subjectName = this.extractSubjectNamesFromSession(existingSession);
      const sessionDate = this.formatSessionDate(existingSession.date);
      const deletionDate = this.formatSessionDate(new Date());

      await this.emailService.sendSessionDeletionNotificationEmail({
        coachName,
        studentName,
        subjectName,
        sessionDate,
        deletionDate,
      });

      this.logger.debug(
        "Session deletion notification email sent successfully to admin",
      );
    } catch (emailError: unknown) {
      this.logger.error(
        `Failed to send session deletion notification email: ${(emailError as Error).message}`,
        emailError,
      );
    }
  }

  async getMySessionsPaginated(
    tutorId: string,
    queryDto: AssignmentSessionSearchPaginationDto,
  ): Promise<PaginatedResponseDto<AssignmentSessionResponseDto>> {
    this.logger.enter("getMySessionsPaginated");

    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

    this.logger.debug(
      `Fetching paginated assignment sessions for tutor ${tutorId} with params: ${JSON.stringify(
        {
          page,
          limit,
          sortBy: queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY,
          sortOrder: queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER,
          searchParam: queryDto.searchParam || "none",
          sessionMonth: queryDto.sessionMonth || "none",
        },
      )}`,
    );

    try {
      // Validate that the tutor exists
      await this.validateTutor(tutorId, "getMySessionsPaginated");

      this.logger.debug("Calling repository findByTutorIdPaginated method");
      const [sessions, total] =
        await this.assignmentSessionRepository.findByTutorIdPaginated(
          tutorId,
          queryDto,
        );

      this.logger.debug(
        `Repository returned ${sessions.length} assignment sessions out of ${total} total for tutor ${tutorId}`,
      );

      // Generate assignment titles
      const titles = await this.generateTitlesForSessions(sessions);

      // Calculate pagination metadata
      const { totalPages, hasNext, hasPrev } = this.calculatePaginationMetadata(
        total,
        page,
        limit,
      );

      this.logger.debug(
        `Pagination metadata: totalPages=${totalPages}, hasNext=${hasNext}, hasPrev=${hasPrev}`,
      );

      // Filter sessions by role first (before mapping to DTO)
      const filteredSessions = filterAssignmentSessionsListByRole(
        sessions,
        UserType.TUTOR,
      ) as AssignmentSession[];

      // Then map to response DTO
      const responseDto = mapPaginatedAssignmentSessionsToResponseDto({
        data: filteredSessions,
        total,
        page,
        limit,
      });

      // Add generated titles to the response
      responseDto.data = this.enrichSessionsWithTitles(
        responseDto.data,
        titles,
      );

      this.logger.debug(
        `Mapped paginated assignment sessions to response DTO with generated titles`,
      );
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
