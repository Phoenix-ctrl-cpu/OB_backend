import { Injectable } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import { AssignmentRepository } from "./repositories/assignment.repository";
import { AssignmentStudentRepository } from "./repositories/assignment-student.repository";
import { AssignmentSubjectRepository } from "./repositories/assignment-subject.repository";
import { Assignment } from "./entities/assignment.entity";
import { AssignmentStudent } from "./entities/assignment-student.entity";
import { AssignmentSubject } from "./entities/assignment-subject.entity";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { JwtUser } from "@common/types/jwt-user.type";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { ErrorCodes } from "@exception/error-codes";
import { UserRepository } from "@userRepositories/user.repository";
import { SubjectRepository } from "@subjectRepositories/subject.repository";
import { PaginationConfig } from "@common/config/pagination.config";
import {
  PaginatedResponseDto,
  AssignmentSearchPaginationDto,
} from "@common/dto/pagination.dto";
import {
  AssignmentResponseDto,
  mapPaginatedAssignmentsToResponseDto,
  mapAssignmentToResponseDto,
  UpdateAssignmentStudentStatusDto,
  AssignmentWithStudentsAndParentsResponseDto,
  StudentWithParentsResponseDto,
  mapAssignmentToStudentsAndParentsResponseDto,
} from "./dto/assignment.dto";
import { UserDetailsService } from "../user-details/user-details.service";
import { UserDetails } from "@userDetailsEntities/user-details.entity";
import { StudentParentRepository } from "@userRepositories/student-parent.repository";
import { StudentRepository } from "@userRepositories/student.repository";
import { UserType } from "@common/enums/user.enums";
import { Parent } from "@userEntities/parent.entity";
import { User } from "@userEntities/user.entity";
import { EmailService } from "../email/email.service";
import { AppConfig } from "../../app.config";
import { filterAssignmentByRole } from "./utils/assignment-fields.util";

@Injectable()
export class AssignmentService {
  private readonly logger = CustomLogger.create(AssignmentService.name);

  constructor(
    private readonly assignmentRepository: AssignmentRepository,
    private readonly assignmentStudentRepository: AssignmentStudentRepository,
    private readonly assignmentSubjectRepository: AssignmentSubjectRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
    private readonly userRepository: UserRepository,
    private readonly userDetailsService: UserDetailsService,
    private readonly subjectRepository: SubjectRepository,
    private readonly studentParentRepository: StudentParentRepository,
    private readonly studentRepository: StudentRepository,
    private readonly emailService: EmailService,
  ) {}

  // Assignment CRUD operations
  async createAssignment(
    data: Partial<Assignment> & {
      studentIds: string[];
      subjectIds: string[];
    },
    currentUser: JwtUser,
  ): Promise<Assignment> {
    this.logger.enter("createAssignment");
    this.logger.debug(
      `Creating assignment with data: ${JSON.stringify({
        title: data.title,
        tutorId: data.tutorId,
        studentCount: data.studentIds?.length || 0,
        subjectCount: data.subjectIds?.length || 0,
        createdBy: currentUser.sub,
      })}`,
    );

    try {
      const { tutor, tutorDetails } = await this.validateAndGetTutor(
        data.tutorId,
      );
      const validatedStudents = await this.validateStudents(data.studentIds);
      const validatedSubjects = await this.validateSubjects(data.subjectIds);

      const newAssignment = await this.createAssignmentRecord(
        data,
        tutorDetails,
        currentUser,
      );

      await this.createStudentAssignments(
        newAssignment.id,
        validatedStudents,
        currentUser,
      );
      await this.createSubjectAssignments(
        newAssignment.id,
        validatedSubjects,
        currentUser,
      );
      await this.sendAssignmentNotificationEmail(
        newAssignment,
        tutor,
        validatedStudents,
        validatedSubjects,
      );

      this.logger.exit("createAssignment");
      return newAssignment;
    } catch (error: unknown) {
      this.logger.error(
        `Error creating assignment: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("createAssignment");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "createAssignment",
        this.constructor.name,
      );
    }
  }

  async getAllAssignments(): Promise<Assignment[]> {
    this.logger.enter("getAllAssignments");
    try {
      const assignments = await this.assignmentRepository.findAll();
      await this.enrichAssignmentsWithTitles(assignments);

      this.logger.exit("getAllAssignments");
      return assignments;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting all assignments: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllAssignments");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllAssignments",
        this.constructor.name,
      );
    }
  }

  async getAllAssignmentsPaginated(
    queryDto: AssignmentSearchPaginationDto,
    currentUser: JwtUser,
  ): Promise<PaginatedResponseDto<AssignmentResponseDto>> {
    this.logger.enter("getAllAssignmentsPaginated");

    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

    this.logger.debug(
      `Fetching paginated assignments with params: ${JSON.stringify({
        page,
        limit,
        sortBy: queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY,
        sortOrder: queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER,
        searchParam: queryDto.searchParam || "none",
        status: queryDto.status || "none",
        createdFrom: queryDto.createdFrom || "none",
        createdTo: queryDto.createdTo || "none",
        userType: currentUser.type,
      })}`,
    );

    try {
      this.logger.debug("Calling repository findAndCountPaginated method");
      const [assignments, total] =
        await this.assignmentRepository.findAndCountPaginated(queryDto);

      this.logger.debug(
        `Repository returned ${assignments.length} assignments out of ${total} total`,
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

      this.logger.debug("Mapping assignments to response DTOs");
      await this.enrichAssignmentsWithTitles(assignments);

      // Map to DTOs first
      const mappedAssignments = mapPaginatedAssignmentsToResponseDto({
        data: assignments,
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      });

      // Then filter DTOs based on user role
      const filteredData = mappedAssignments.data.map((assignment) =>
        filterAssignmentByRole(assignment, currentUser.type as UserType),
      ) as AssignmentResponseDto[];

      const result = {
        ...mappedAssignments,
        data: filteredData,
      };

      this.logger.debug(
        `Returning ${result.data.length} assignments for page ${page}`,
      );
      this.logger.exit("getAllAssignmentsPaginated");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting paginated assignments: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllAssignmentsPaginated");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllAssignmentsPaginated",
        this.constructor.name,
      );
    }
  }

  async getAssignmentById(
    id: string,
    currentUser: JwtUser,
  ): Promise<AssignmentResponseDto> {
    this.logger.enter("getAssignmentById");
    this.logger.debug(`Fetching assignment with ID: ${id}`);

    try {
      this.logger.debug("Calling repository to find assignment by ID");
      const assignment = await this.assignmentRepository.findById(id);
      if (!assignment) {
        this.logger.warn(`Assignment not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ASSIGNMENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "getAssignmentById"),
        );
      }
      this.logger.debug(
        `Assignment found: ${assignment.title} (ID: ${assignment.id}) with ${assignment.students?.length || 0} students`,
      );

      // Get students with their parents
      const studentsWithParents: StudentWithParentsResponseDto[] = [];

      if (assignment.students && assignment.students.length > 0) {
        this.logger.debug(
          `Processing ${assignment.students.length} students to get their parents`,
        );

        const studentIds = assignment.students.map((s) => s.studentId);
        const allStudentParents =
          await this.studentParentRepository.findByStudentIds(studentIds);

        const parentsByStudentId = new Map<string, Parent[]>();
        for (const sp of allStudentParents) {
          if (!parentsByStudentId.has(sp.studentId)) {
            parentsByStudentId.set(sp.studentId, []);
          }
          parentsByStudentId.get(sp.studentId).push(sp.parent);
        }

        for (const assignmentStudent of assignment.students) {
          const parents =
            parentsByStudentId.get(assignmentStudent.studentId) || [];

          this.logger.debug(
            `Found ${parents.length} parents for student ${assignmentStudent.studentId}`,
          );

          studentsWithParents.push({
            id: assignmentStudent.id,
            studentId: assignmentStudent.studentId,
            status: assignmentStudent.status,
            targetDate: assignmentStudent.targetDate,
            completionDate: assignmentStudent.completionDate,
            createdAt: assignmentStudent.createdAt,
            updatedAt: assignmentStudent.updatedAt,
            student: assignmentStudent.student,
            parents: parents,
          });
        }
      }

      // Map to response DTO with students and parents
      const responseDto: AssignmentResponseDto = {
        ...mapAssignmentToResponseDto(assignment),
        students: studentsWithParents,
      };

      // Generate and assign title
      this.logger.debug("Generating title for assignment");
      const titles = await this.generateAssignmentTitles([assignment.id]);
      responseDto.title = titles[assignment.id] || responseDto.title;

      // Filter based on user role
      const filteredResponseDto = this.filterAssignmentByRole(
        responseDto,
        currentUser.type as UserType,
      ) as AssignmentResponseDto;

      this.logger.debug(
        `Successfully mapped assignment to response DTO with ${studentsWithParents.length} students and their parents`,
      );

      this.logger.exit("getAssignmentById");
      return filteredResponseDto;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting assignment by id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAssignmentById");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAssignmentById",
        this.constructor.name,
      );
    }
  }

  async getAssignmentWithStudentsAndParents(
    id: string,
    currentUser: JwtUser,
  ): Promise<AssignmentWithStudentsAndParentsResponseDto | null> {
    this.logger.enter("getAssignmentWithStudentsAndParents");
    this.logger.debug(
      `Fetching assignment with students and parents for ID: ${id}`,
    );

    try {
      // Get assignment with all relations
      this.logger.debug(
        "Calling repository to find assignment by ID with relations",
      );
      const assignment = await this.assignmentRepository.findById(id);
      if (!assignment) {
        this.logger.warn(`Assignment not found with ID: ${id}`);
        this.logger.exit("getAssignmentWithStudentsAndParents");
        return null;
      }

      this.logger.debug(
        `Assignment found: ${assignment.title} (ID: ${assignment.id}) with ${assignment.students?.length || 0} students`,
      );

      // Get students with their parents
      const studentsWithParents: StudentWithParentsResponseDto[] = [];

      if (assignment.students && assignment.students.length > 0) {
        this.logger.debug(
          `Processing ${assignment.students.length} students to get their parents`,
        );

        for (const assignmentStudent of assignment.students) {
          this.logger.debug(
            `Getting parents for student: ${assignmentStudent.studentId}`,
          );

          // Get parents for this student
          const studentParents =
            await this.studentParentRepository.findByStudentId(
              assignmentStudent.studentId,
            );

          const parents = studentParents.map((sp) => sp.parent);

          this.logger.debug(
            `Found ${parents.length} parents for student ${assignmentStudent.studentId}`,
          );

          // Create student with parents response
          const studentWithParents: StudentWithParentsResponseDto = {
            id: assignmentStudent.id,
            studentId: assignmentStudent.studentId,
            status: assignmentStudent.status,
            targetDate: assignmentStudent.targetDate,
            completionDate: assignmentStudent.completionDate,
            createdAt: assignmentStudent.createdAt,
            updatedAt: assignmentStudent.updatedAt,
            student: assignmentStudent.student,
            parents: parents,
          };

          studentsWithParents.push(studentWithParents);
        }
      }

      // Map to comprehensive response DTO
      const responseDto = mapAssignmentToStudentsAndParentsResponseDto(
        assignment,
        studentsWithParents,
      );

      // Generate and assign title
      this.logger.debug("Generating title for assignment");
      const titles = await this.generateAssignmentTitles([assignment.id]);
      responseDto.title = titles[assignment.id] || responseDto.title;

      // Filter based on user role
      const filteredResponseDto = this.filterAssignmentByRole(
        responseDto,
        currentUser.type as UserType,
      ) as AssignmentWithStudentsAndParentsResponseDto;

      this.logger.debug(
        `Successfully mapped assignment to response DTO with ${studentsWithParents.length} students and their parents`,
      );

      this.logger.exit("getAssignmentWithStudentsAndParents");
      return filteredResponseDto;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting assignment with students and parents: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAssignmentWithStudentsAndParents");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAssignmentWithStudentsAndParents",
        this.constructor.name,
      );
    }
  }

  /**
   * Validates tutor and returns tutor and tutor details
   */
  private async validateAndGetTutor(
    tutorId: string,
  ): Promise<{ tutor: User; tutorDetails: UserDetails }> {
    this.logger.debug(`Validating tutor with ID: ${tutorId}`);
    const tutor = await this.userRepository.findById(tutorId);
    if (!tutor) {
      this.logger.error(`Tutor not found with ID: ${tutorId}`);
      throw new AppException(
        ErrorCodes.TUTOR_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, "createAssignment"),
      );
    }

    const tutorDetails = await this.userDetailsService.getUserDetailsByUserId(
      tutor.id,
    );
    if (!tutorDetails) {
      this.logger.error(`Tutor details not found with ID: ${tutor.id}`);
      throw new AppException(
        ErrorCodes.TUTOR_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, "createAssignment"),
      );
    }

    this.logger.debug(`Tutor validated: ${tutor.firstName} ${tutor.lastName}`);
    return { tutor, tutorDetails };
  }

  /**
   * Validates all students and returns a set of validated student IDs
   */
  private async validateStudents(studentIds: string[]): Promise<Set<string>> {
    this.logger.debug(
      `Validating ${studentIds.length} students before creating assignment`,
    );
    const validatedStudents = new Set<string>();

    for (const studentId of studentIds) {
      this.logger.debug(`Validating student with ID: ${studentId}`);
      const student = await this.studentRepository.findById(studentId);
      if (!student) {
        this.logger.error(`Student with ID ${studentId} not found`);
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "createAssignment"),
        );
      }
      this.logger.debug(
        `Student validated: ${student.firstName} ${student.lastName}`,
      );
      validatedStudents.add(studentId);
    }

    return validatedStudents;
  }

  /**
   * Validates all subjects and returns an array of validated subject IDs
   */
  private async validateSubjects(subjectIds: string[]): Promise<string[]> {
    this.logger.debug(
      `Validating ${subjectIds.length} subjects before creating assignment`,
    );
    const validatedSubjects: string[] = [];

    for (const subjectId of subjectIds) {
      this.logger.debug(`Validating subject with ID: ${subjectId}`);
      const subject = await this.subjectRepository.findById(subjectId);
      if (!subject) {
        this.logger.error(`Subject with ID ${subjectId} not found`);
        throw new AppException(
          ErrorCodes.SUBJECT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "createAssignment"),
        );
      }
      this.logger.debug(`Subject validated: ${subject.name}`);
      validatedSubjects.push(subjectId);
    }

    return validatedSubjects;
  }

  /**
   * Creates the assignment record in the database
   */
  private async createAssignmentRecord(
    data: Partial<Assignment> & {
      studentIds: string[];
      subjectIds: string[];
    },
    tutorDetails: UserDetails,
    currentUser: JwtUser,
  ): Promise<Assignment> {
    this.logger.debug(
      "All validations passed, creating assignment in database",
    );
    const assignmentData: Partial<Assignment> = {
      title: "", // Will be generated after relationships are created
      description: data.description,
      tutorId: data.tutorId,
      clientRate: data.clientRate,
      tutorRate:
        typeof data.tutorRate === "number" && data.tutorRate > -1
          ? data.tutorRate
          : tutorDetails.hourlyRate,
      createdBy: currentUser.sub,
    };

    const newAssignment =
      await this.assignmentRepository.createAssignment(assignmentData);
    this.logger.debug(`Assignment created with ID: ${newAssignment.id}`);
    return newAssignment;
  }

  /**
   * Creates assignment-student relationships
   */
  private async createStudentAssignments(
    assignmentId: string,
    validatedStudents: Set<string>,
    currentUser: JwtUser,
  ): Promise<void> {
    this.logger.debug(`Creating ${validatedStudents.size} student assignments`);

    for (const studentId of validatedStudents) {
      this.logger.debug(
        `Creating assignment-student relationship for student: ${studentId}`,
      );
      await this.assignmentStudentRepository.createAssignmentStudent({
        assignmentId,
        studentId,
        createdBy: currentUser.sub,
      });
      this.logger.debug(
        `Student ${studentId} assigned to assignment ${assignmentId}`,
      );
    }
  }

  /**
   * Creates assignment-subject relationships
   */
  private async createSubjectAssignments(
    assignmentId: string,
    validatedSubjects: string[],
    currentUser: JwtUser,
  ): Promise<void> {
    this.logger.debug(
      `Creating ${validatedSubjects.length} subject assignments`,
    );

    for (const subjectId of validatedSubjects) {
      this.logger.debug(
        `Creating assignment-subject relationship for subject: ${subjectId}`,
      );
      await this.assignmentSubjectRepository.createAssignmentSubject({
        assignmentId,
        subjectId,
        createdBy: currentUser.sub,
      });
      this.logger.debug(
        `Subject ${subjectId} assigned to assignment ${assignmentId}`,
      );
    }
  }

  /**
   * Sends email notification to tutor
   */
  private async sendAssignmentNotificationEmail(
    assignment: Assignment,
    tutor: User,
    validatedStudents: Set<string>,
    validatedSubjects: string[],
  ): Promise<void> {
    this.logger.debug("Preparing to send email notification to tutor");

    try {
      const frontendUrl = AppConfig.get("FRONTEND_URL");
      const assignmentUrl = frontendUrl
        ? `${frontendUrl}/assignments/assignment-details/${assignment.id}`
        : undefined;

      const studentNames = await this.collectStudentNames(validatedStudents);
      const subjectNames = await this.collectSubjectNames(validatedSubjects);

      await this.emailService.sendAssignmentNotificationEmail({
        assignmentId: assignment.id,
        tutorName: `${tutor.firstName} ${tutor.lastName}`,
        tutorEmail: tutor.email,
        assignmentUrl,
        studentNames,
        subjectNames,
        tutorRate: assignment.tutorRate || 0,
      });

      this.logger.debug(
        `Assignment notification email sent successfully to tutor: ${tutor.email}`,
      );
    } catch (emailError: unknown) {
      // Log error but don't fail the assignment creation
      this.logger.error(
        `Failed to send assignment notification email: ${(emailError as Error).message}`,
        emailError,
      );
    }
  }

  /**
   * Collects student names for email notification
   */
  private async collectStudentNames(
    validatedStudents: Set<string>,
  ): Promise<string[]> {
    const studentNames: string[] = [];
    for (const studentId of validatedStudents) {
      const student = await this.studentRepository.findById(studentId);
      if (student) {
        const fullName = `${student.firstName} ${student.lastName}`.trim();
        studentNames.push(fullName);
      }
    }
    return studentNames;
  }

  /**
   * Collects subject names for email notification
   */
  private async collectSubjectNames(
    validatedSubjects: string[],
  ): Promise<string[]> {
    const subjectNames: string[] = [];
    for (const subjectId of validatedSubjects) {
      const subject = await this.subjectRepository.findById(subjectId);
      if (subject) {
        subjectNames.push(subject.name);
      }
    }
    return subjectNames;
  }

  /**
   * Validates student IDs and returns a set of validated student IDs
   */
  private async validateStudentIds(
    studentIds: string[],
  ): Promise<[Set<string>, string]> {
    let studentNames = "";
    const validatedStudents = new Set<string>();
    if (studentIds.length === 0) {
      return [validatedStudents, studentNames];
    }

    this.logger.debug(
      `Validating ${studentIds.length} students before updating assignment`,
    );
    for (const studentId of studentIds) {
      this.logger.debug(`Validating student with ID: ${studentId}`);
      const student = await this.studentRepository.findById(studentId);
      if (!student) {
        this.logger.error(`Student with ID ${studentId} not found`);
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "updateAssignment"),
        );
      }
      this.logger.debug(
        `Student validated: ${student.firstName} ${student.lastName}`,
      );
      validatedStudents.add(studentId);
      studentNames += `${student.firstName} ${student.lastName}, `;
    }
    if (studentNames.length > 0) {
      studentNames = studentNames.slice(0, -2);
    }
    return [validatedStudents, studentNames];
  }

  /**
   * Validates subject IDs and returns an array of validated subject IDs
   */
  private async validateSubjectIds(
    subjectIds: string[],
  ): Promise<[string[], string]> {
    let subjectNames = "";
    const validatedSubjects: string[] = [];
    if (subjectIds.length === 0) {
      return [validatedSubjects, subjectNames];
    }

    this.logger.debug(
      `Validating ${subjectIds.length} subjects before updating assignment`,
    );
    for (const subjectId of subjectIds) {
      this.logger.debug(`Validating subject with ID: ${subjectId}`);
      const subject = await this.subjectRepository.findById(subjectId);
      if (!subject) {
        this.logger.error(`Subject with ID ${subjectId} not found`);
        throw new AppException(
          ErrorCodes.SUBJECT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "updateAssignment"),
        );
      }
      this.logger.debug(`Subject validated: ${subject.name}`);
      validatedSubjects.push(subjectId);
      subjectNames += `${subject.name}, `;
    }
    if (subjectNames.length > 0) {
      subjectNames = subjectNames.slice(0, -2);
    }
    return [validatedSubjects, subjectNames];
  }

  /**
   * Updates student assignments for an assignment
   */
  private async updateStudentAssignments(
    assignmentId: string,
    studentIds: string[],
    validatedStudents: Set<string>,
    currentUser: JwtUser,
  ): Promise<void> {
    this.logger.debug(`Processing ${studentIds.length} student assignments`);
    // Remove existing student assignments
    this.logger.debug("Removing existing student assignments");
    const existingStudentAssignments =
      await this.assignmentStudentRepository.findByAssignmentId(assignmentId);
    this.logger.debug(
      `Found ${existingStudentAssignments.length} existing student assignments to remove`,
    );
    for (const existingAssignment of existingStudentAssignments) {
      await this.assignmentStudentRepository.deleteAssignmentStudent(
        existingAssignment.id,
      );
      this.logger.debug(
        `Removed existing student assignment: ${existingAssignment.id}`,
      );
    }

    // Add new student assignments
    if (validatedStudents.size > 0) {
      this.logger.debug(
        `Adding ${validatedStudents.size} new student assignments`,
      );
      for (const studentId of validatedStudents) {
        this.logger.debug(
          `Creating assignment-student relationship for student: ${studentId}`,
        );
        await this.assignmentStudentRepository.createAssignmentStudent({
          assignmentId,
          studentId,
          createdBy: currentUser.sub,
        });
        this.logger.debug(
          `Student ${studentId} assigned to assignment ${assignmentId}`,
        );
      }
    } else {
      this.logger.debug("No new student assignments to add");
    }
  }

  /**
   * Updates subject assignments for an assignment
   */
  private async updateSubjectAssignments(
    assignmentId: string,
    subjectIds: string[],
    validatedSubjects: string[],
    currentUser: JwtUser,
  ): Promise<void> {
    this.logger.debug(`Processing ${subjectIds.length} subject assignments`);
    // Remove existing subject assignments
    this.logger.debug("Removing existing subject assignments");
    const existingSubjectAssignments =
      await this.assignmentSubjectRepository.findByAssignmentId(assignmentId);
    this.logger.debug(
      `Found ${existingSubjectAssignments.length} existing subject assignments to remove`,
    );
    for (const existingAssignment of existingSubjectAssignments) {
      await this.assignmentSubjectRepository.deleteAssignmentSubject(
        existingAssignment.id,
      );
      this.logger.debug(
        `Removed existing subject assignment: ${existingAssignment.id}`,
      );
    }

    // Add new subject assignments
    if (validatedSubjects.length > 0) {
      this.logger.debug(
        `Adding ${validatedSubjects.length} new subject assignments`,
      );
      for (const subjectId of validatedSubjects) {
        this.logger.debug(
          `Creating assignment-subject relationship for subject: ${subjectId}`,
        );
        await this.assignmentSubjectRepository.createAssignmentSubject({
          assignmentId,
          subjectId,
          createdBy: currentUser.sub,
        });
        this.logger.debug(
          `Subject ${subjectId} assigned to assignment ${assignmentId}`,
        );
      }
    } else {
      this.logger.debug("No new subject assignments to add");
    }
  }

  async updateAssignment(
    id: string,
    data: Partial<Assignment> & {
      studentIds?: string[];
      subjectIds?: string[];
    },
    currentUser: JwtUser,
  ): Promise<Assignment | null> {
    this.logger.enter("updateAssignment");
    this.logger.debug(
      `Updating assignment with ID: ${id} by user: ${currentUser.email} (${currentUser.type})`,
    );
    this.logger.debug(
      `Update data: ${JSON.stringify({
        title: data.title,
        description: data.description,
        tutorId: data.tutorId,
        clientRate: data.clientRate,
        tutorRate: data.tutorRate,
        studentCount: data.studentIds?.length || 0,
        subjectCount: data.subjectIds?.length || 0,
      })}`,
    );

    try {
      // Step 1: Check if assignment exists
      this.logger.debug("Checking if assignment exists");
      const existingAssignment = await this.assignmentRepository.findById(id);
      if (!existingAssignment) {
        this.logger.warn(`Assignment not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ASSIGNMENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "updateAssignment"),
        );
      }
      this.logger.debug(
        `Assignment found: ${existingAssignment.title} (created by: ${existingAssignment.createdBy})`,
      );

      // Step 2: Validate students and subjects
      const { studentIds, subjectIds, ...assignmentData } = data;
      const [validatedStudents] =
        studentIds && studentIds.length > 0
          ? await this.validateStudentIds(studentIds)
          : [new Set<string>()];

      const [validatedSubjects] =
        subjectIds && subjectIds.length > 0
          ? await this.validateSubjectIds(subjectIds)
          : [[]];

      // Step 3: Update assignment basic fields (without title - will be generated)
      this.logger.debug(
        "All validations passed, updating assignment basic fields",
      );
      this.logger.debug(
        `Assignment data to update: ${JSON.stringify(assignmentData)}`,
      );
      const updatedAssignment =
        await this.assignmentRepository.updateAssignment(id, {
          ...assignmentData,
          updatedBy: currentUser.sub,
        });
      this.logger.debug(`Assignment basic fields updated successfully`);

      // Step 4: Handle student assignments if provided
      if (studentIds !== undefined) {
        await this.updateStudentAssignments(
          id,
          studentIds,
          validatedStudents,
          currentUser,
        );
      }

      // Step 5: Handle subject assignments if provided
      if (subjectIds !== undefined) {
        await this.updateSubjectAssignments(
          id,
          subjectIds,
          validatedSubjects,
          currentUser,
        );
      }

      this.logger.exit("updateAssignment");
      return updatedAssignment;
    } catch (error: unknown) {
      this.logger.error(
        `Error updating assignment: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateAssignment");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateAssignment",
        this.constructor.name,
      );
    }
  }

  async deleteAssignment(id: string): Promise<void> {
    this.logger.enter("deleteAssignment");
    try {
      await this.assignmentRepository.deleteAssignment(id);
      this.logger.exit("deleteAssignment");
    } catch (error: unknown) {
      this.logger.error(
        `Error deleting assignment: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("deleteAssignment");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "deleteAssignment",
        this.constructor.name,
      );
    }
  }

  async getAssignmentsByTutorId(tutorId: string): Promise<Assignment[]> {
    this.logger.enter("getAssignmentsByTutorId");
    try {
      const assignments =
        await this.assignmentRepository.findByTutorId(tutorId);
      await this.enrichAssignmentsWithTitles(assignments);

      this.logger.exit("getAssignmentsByTutorId");
      return assignments;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting assignments by tutor id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAssignmentsByTutorId");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAssignmentsByTutorId",
        this.constructor.name,
      );
    }
  }

  async getAssignmentsByTutorIdPaginated(
    tutorId: string,
    queryDto: AssignmentSearchPaginationDto,
    currentUser: JwtUser,
  ): Promise<PaginatedResponseDto<AssignmentResponseDto>> {
    this.logger.enter("getAssignmentsByTutorIdPaginated");
    this.logger.debug(
      `Fetching paginated assignments by tutor ID with params: ${JSON.stringify(
        {
          tutorId,
          page: queryDto.page || PaginationConfig.DEFAULT_PAGE,
          limit: queryDto.limit || PaginationConfig.DEFAULT_LIMIT,
          sortBy: queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY,
          sortOrder: queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER,
          searchParam: queryDto.searchParam || "none",
          createdFrom: queryDto.createdFrom || "none",
          createdTo: queryDto.createdTo || "none",
        },
      )}`,
    );

    try {
      const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
      const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

      this.logger.debug("Calling repository findByTutorIdPaginated method");
      const tutor = await this.userRepository.findById(tutorId);
      if (!tutor || tutor.type !== UserType.TUTOR) {
        this.logger.error(`Tutor not found with ID: ${tutorId}`);
        throw new AppException(
          ErrorCodes.TUTOR_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "getAssignmentsByTutorIdPaginated",
          ),
        );
      }
      const [assignments, total] =
        await this.assignmentRepository.findByTutorIdPaginated(
          tutorId,
          queryDto,
        );

      this.logger.debug(
        `Repository returned ${assignments.length} assignments out of ${total} total for tutor ${tutorId}`,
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

      this.logger.debug("Mapping assignments to response DTOs");
      await this.enrichAssignmentsWithTitles(assignments);

      // Filter assignments based on logged-in user role (hide client rate for tutors)
      const filteredAssignments = this.filterAssignmentsByRole(
        assignments,
        currentUser.type as UserType,
      );

      const result = mapPaginatedAssignmentsToResponseDto({
        data: filteredAssignments,
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      });

      this.logger.debug(
        `Returning ${result.data.length} assignments for tutor ${tutorId} on page ${page}`,
      );
      this.logger.exit("getAssignmentsByTutorIdPaginated");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting paginated assignments by tutor id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAssignmentsByTutorIdPaginated");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAssignmentsByTutorIdPaginated",
        this.constructor.name,
      );
    }
  }

  async getAssignmentsByStatus(status: string): Promise<Assignment[]> {
    this.logger.enter("getAssignmentsByStatus");
    try {
      const assignments = await this.assignmentRepository.findByStatus(status);
      await this.enrichAssignmentsWithTitles(assignments);

      this.logger.exit("getAssignmentsByStatus");
      return assignments;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting assignments by status: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAssignmentsByStatus");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAssignmentsByStatus",
        this.constructor.name,
      );
    }
  }

  // Assignment Student operations
  async addStudentToAssignment(
    data: Partial<AssignmentStudent>,
    currentUser: JwtUser,
  ): Promise<AssignmentStudent> {
    this.logger.enter("addStudentToAssignment");

    try {
      const assignment = await this.assignmentRepository.findById(
        data.assignmentId,
      );
      if (!assignment) {
        throw new AppException(
          ErrorCodes.ASSIGNMENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "addStudentToAssignment",
          ),
        );
      }

      const student = await this.studentRepository.findById(data.studentId);
      if (!student) {
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "addStudentToAssignment",
          ),
        );
      }

      const assignmentStudent =
        await this.assignmentStudentRepository.findByAssignmentAndStudent(
          assignment.id,
          student.id,
        );
      if (assignmentStudent) {
        throw new AppException(
          ErrorCodes.ASSIGNMENT_STUDENT_ALREADY_EXISTS,
          new CustomExceptionSource(
            this.constructor.name,
            "addStudentToAssignment",
          ),
        );
      }

      const newAssignmentStudent =
        await this.assignmentStudentRepository.createAssignmentStudent({
          ...data,
          createdBy: currentUser.sub,
        });
      this.logger.exit("addStudentToAssignment");
      return newAssignmentStudent;
    } catch (error: unknown) {
      this.logger.error(
        `Error adding student to assignment: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("addStudentToAssignment");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "addStudentToAssignment",
        this.constructor.name,
      );
    }
  }

  async getAllAssignmentStudents(): Promise<AssignmentStudent[]> {
    this.logger.enter("getAllAssignmentStudents");
    try {
      const assignmentStudents =
        await this.assignmentStudentRepository.findAll();
      this.logger.exit("getAllAssignmentStudents");
      return assignmentStudents;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting all assignment students: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllAssignmentStudents");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllAssignmentStudents",
        this.constructor.name,
      );
    }
  }

  async getAssignmentStudentById(
    id: string,
  ): Promise<AssignmentStudent | null> {
    this.logger.enter("getAssignmentStudentById");
    try {
      const assignmentStudent =
        await this.assignmentStudentRepository.findById(id);
      this.logger.exit("getAssignmentStudentById");
      return assignmentStudent;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting assignment student by id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAssignmentStudentById");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAssignmentStudentById",
        this.constructor.name,
      );
    }
  }

  async updateAssignmentStudent(
    id: string,
    data: Partial<AssignmentStudent>,
    currentUser: JwtUser,
  ): Promise<AssignmentStudent | null> {
    this.logger.enter("updateAssignmentStudent");
    try {
      const assignmentStudent =
        await this.assignmentStudentRepository.updateAssignmentStudent(id, {
          ...data,
          updatedBy: currentUser.sub,
        });
      this.logger.exit("updateAssignmentStudent");
      return assignmentStudent;
    } catch (error: unknown) {
      this.logger.error(
        `Error updating assignment student: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateAssignmentStudent");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateAssignmentStudent",
        this.constructor.name,
      );
    }
  }

  async removeStudentFromAssignment(id: string): Promise<void> {
    this.logger.enter("removeStudentFromAssignment");
    try {
      await this.assignmentStudentRepository.deleteAssignmentStudent(id);
      this.logger.exit("removeStudentFromAssignment");
    } catch (error: unknown) {
      this.logger.error(
        `Error removing student from assignment: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("removeStudentFromAssignment");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "removeStudentFromAssignment",
        this.constructor.name,
      );
    }
  }

  async getStudentsByAssignmentId(
    assignmentId: string,
  ): Promise<AssignmentStudent[]> {
    this.logger.enter("getStudentsByAssignmentId");
    try {
      const assignmentStudents =
        await this.assignmentStudentRepository.findByAssignmentId(assignmentId);
      this.logger.exit("getStudentsByAssignmentId");
      return assignmentStudents;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting students by assignment id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getStudentsByAssignmentId");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getStudentsByAssignmentId",
        this.constructor.name,
      );
    }
  }

  async getAssignmentsByStudentId(
    studentId: string,
  ): Promise<AssignmentStudent[]> {
    this.logger.enter("getAssignmentsByStudentId");
    try {
      const assignmentStudents =
        await this.assignmentStudentRepository.findByStudentId(studentId);
      await this.enrichAssignmentStudentsWithTitles(assignmentStudents);

      this.logger.exit("getAssignmentsByStudentId");
      return assignmentStudents;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting assignments by student id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAssignmentsByStudentId");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAssignmentsByStudentId",
        this.constructor.name,
      );
    }
  }

  // Assignment Subject operations
  async addSubjectToAssignment(
    data: Partial<AssignmentSubject>,
    currentUser: JwtUser,
  ): Promise<AssignmentSubject> {
    this.logger.enter("addSubjectToAssignment");

    try {
      const assignment = await this.assignmentRepository.findById(
        data.assignmentId,
      );
      if (!assignment) {
        throw new AppException(
          ErrorCodes.ASSIGNMENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "addSubjectToAssignment",
          ),
        );
      }

      const subject = await this.subjectRepository.findById(data.subjectId);
      if (!subject) {
        throw new AppException(
          ErrorCodes.SUBJECT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "addSubjectToAssignment",
          ),
        );
      }

      const assignmentSubject =
        await this.assignmentSubjectRepository.findByAssignmentAndSubject(
          assignment.id,
          subject.id,
        );
      if (assignmentSubject) {
        throw new AppException(
          ErrorCodes.ASSIGNMENT_SUBJECT_ALREADY_EXISTS,
          new CustomExceptionSource(
            this.constructor.name,
            "addSubjectToAssignment",
          ),
        );
      }

      const newAssignmentSubject =
        await this.assignmentSubjectRepository.createAssignmentSubject({
          ...data,
          createdBy: currentUser.sub,
        });
      this.logger.exit("addSubjectToAssignment");
      return newAssignmentSubject;
    } catch (error: unknown) {
      this.logger.error(
        `Error adding subject to assignment: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("addSubjectToAssignment");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "addSubjectToAssignment",
        this.constructor.name,
      );
    }
  }

  async getAllAssignmentSubjects(): Promise<AssignmentSubject[]> {
    this.logger.enter("getAllAssignmentSubjects");
    try {
      const assignmentSubjects =
        await this.assignmentSubjectRepository.findAll();
      this.logger.exit("getAllAssignmentSubjects");
      return assignmentSubjects;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting all assignment subjects: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllAssignmentSubjects");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllAssignmentSubjects",
        this.constructor.name,
      );
    }
  }

  async getAssignmentSubjectById(
    id: string,
  ): Promise<AssignmentSubject | null> {
    this.logger.enter("getAssignmentSubjectById");
    try {
      const assignmentSubject =
        await this.assignmentSubjectRepository.findById(id);
      this.logger.exit("getAssignmentSubjectById");
      return assignmentSubject;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting assignment subject by id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAssignmentSubjectById");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAssignmentSubjectById",
        this.constructor.name,
      );
    }
  }

  async updateAssignmentSubject(
    id: string,
    data: Partial<AssignmentSubject>,
  ): Promise<AssignmentSubject | null> {
    this.logger.enter("updateAssignmentSubject");
    try {
      const assignmentSubject =
        await this.assignmentSubjectRepository.updateAssignmentSubject(
          id,
          data,
        );
      this.logger.exit("updateAssignmentSubject");
      return assignmentSubject;
    } catch (error: unknown) {
      this.logger.error(
        `Error updating assignment subject: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateAssignmentSubject");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateAssignmentSubject",
        this.constructor.name,
      );
    }
  }

  async removeSubjectFromAssignment(id: string): Promise<void> {
    this.logger.enter("removeSubjectFromAssignment");
    try {
      await this.assignmentSubjectRepository.deleteAssignmentSubject(id);
      this.logger.exit("removeSubjectFromAssignment");
    } catch (error: unknown) {
      this.logger.error(
        `Error removing subject from assignment: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("removeSubjectFromAssignment");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "removeSubjectFromAssignment",
        this.constructor.name,
      );
    }
  }

  async getSubjectsByAssignmentId(
    assignmentId: string,
  ): Promise<AssignmentSubject[]> {
    this.logger.enter("getSubjectsByAssignmentId");
    try {
      const assignmentSubjects =
        await this.assignmentSubjectRepository.findByAssignmentId(assignmentId);
      this.logger.exit("getSubjectsByAssignmentId");
      return assignmentSubjects;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting subjects by assignment id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getSubjectsByAssignmentId");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getSubjectsByAssignmentId",
        this.constructor.name,
      );
    }
  }

  async getAssignmentsBySubjectId(
    subjectId: string,
    queryDto: AssignmentSearchPaginationDto,
  ): Promise<PaginatedResponseDto<AssignmentSubject>> {
    this.logger.enter("getAssignmentsBySubjectId");

    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

    this.logger.debug(
      `Fetching paginated assignments by subject ID with params: ${JSON.stringify(
        {
          subjectId,
          page,
          limit,
          sortBy: queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY,
          sortOrder: queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER,
          searchParam: queryDto.searchParam || "none",
          status: queryDto.status || "none",
          createdFrom: queryDto.createdFrom || "none",
          createdTo: queryDto.createdTo || "none",
        },
      )}`,
    );

    try {
      this.logger.debug("Calling repository findBySubjectIdPaginated method");
      const [assignmentSubjects, total] =
        await this.assignmentSubjectRepository.findBySubjectIdPaginated(
          subjectId,
          queryDto,
        );

      this.logger.debug(
        `Repository returned ${assignmentSubjects.length} assignment subjects out of ${total} total`,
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

      this.logger.debug("Enriching assignment subjects with titles");
      await this.enrichAssignmentSubjectsWithTitles(assignmentSubjects);

      const result: PaginatedResponseDto<AssignmentSubject> = {
        data: assignmentSubjects,
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      };

      this.logger.debug(
        `Returning ${result.data.length} assignment subjects for page ${page}`,
      );
      this.logger.exit("getAssignmentsBySubjectId");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting assignments by subject id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAssignmentsBySubjectId");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAssignmentsBySubjectId",
        this.constructor.name,
      );
    }
  }

  async toggleAssignmentStatus(
    id: string,
    data: UpdateAssignmentStudentStatusDto,
    currentUser: JwtUser,
  ): Promise<AssignmentResponseDto> {
    this.logger.enter("toggleAssignmentStatus");
    this.logger.debug(
      `Toggling assignment status for ID: ${id} by user: ${currentUser.sub}`,
    );

    try {
      // Check if assignment exists and is not deleted
      this.logger.debug("Checking if assignment exists and is not deleted");
      const existingAssignment =
        await this.assignmentRepository.findByIdForToggle(id);
      if (!existingAssignment) {
        this.logger.warn(`Assignment not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ASSIGNMENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "toggleAssignmentStatus",
          ),
        );
      }

      this.logger.debug(
        `Assignment found: ${existingAssignment.title} (current status: ${existingAssignment.status})`,
      );

      if (data.status == existingAssignment.status) {
        this.logger.warn(`Assignment status is already ${data.status}`);
        throw new AppException(
          data.status == "active"
            ? ErrorCodes.ASSIGNMENT_ALREADY_ACTIVE
            : ErrorCodes.ASSIGNMENT_ALREADY_INACTIVE,
          new CustomExceptionSource(
            this.constructor.name,
            "toggleAssignmentStatus",
          ),
        );
      }
      // Determine new status based on current status
      this.logger.debug(
        `Toggling status from ${existingAssignment.status} to ${data.status}`,
      );

      // Toggle the assignment status
      this.logger.debug("Calling repository to toggle assignment status");
      const toggledAssignment =
        await this.assignmentRepository.toggleAssignmentStatus(
          id,
          data.status,
          currentUser.sub,
        );

      if (!toggledAssignment) {
        this.logger.error(`Failed to toggle assignment status with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ASSIGNMENT_UPDATE_FAILED,
          new CustomExceptionSource(
            this.constructor.name,
            "toggleAssignmentStatus",
          ),
        );
      }

      this.logger.debug(
        `Assignment status toggled successfully: ${toggledAssignment.title} (ID: ${toggledAssignment.id}, new status: ${toggledAssignment.status})`,
      );

      // Map to response DTO
      const responseDto = mapAssignmentToResponseDto(toggledAssignment);
      this.logger.debug(
        `Mapped assignment to response DTO: ${JSON.stringify(responseDto)}`,
      );

      this.logger.exit("toggleAssignmentStatus");
      return responseDto;
    } catch (error) {
      this.logger.error(`Error toggling assignment status`, error);
      this.logger.exit("toggleAssignmentStatus");
      throw error;
    }
  }

  /**
   * Generate assignment titles from assignment IDs
   * Format: "Student1, Student2 with TutorName for Subject1, Subject2, Subject3"
   * @param assignmentIds - Array of assignment IDs
   * @returns Object mapping assignment IDs to their generated titles
   * @optimized Fetches all assignments and tutors in bulk to prevent N+1 queries
   */
  /**
   * Helper method to generate and assign titles to assignments
   */
  private async enrichAssignmentsWithTitles(
    assignments: Assignment[],
  ): Promise<void> {
    if (assignments.length === 0) return;

    this.logger.debug(
      `Generating titles for ${assignments.length} assignments`,
    );
    const assignmentIds = assignments.map((a) => a.id);
    const titles = await this.generateAssignmentTitles(assignmentIds);

    assignments.forEach((assignment) => {
      assignment.title = titles[assignment.id] || assignment.title || "";
    });
    this.logger.debug("Successfully assigned generated titles");
  }

  /**
   * Helper method to generate and assign titles to assignment students
   */
  private async enrichAssignmentStudentsWithTitles(
    assignmentStudents: AssignmentStudent[],
  ): Promise<void> {
    if (assignmentStudents.length === 0) return;

    this.logger.debug(
      `Generating titles for ${assignmentStudents.length} assignments`,
    );
    const assignmentIds = assignmentStudents
      .map((as) => as.assignmentId)
      .filter(Boolean);
    const titles = await this.generateAssignmentTitles(assignmentIds);

    assignmentStudents.forEach((assignmentStudent) => {
      if (assignmentStudent.assignment) {
        assignmentStudent.assignment.title =
          titles[assignmentStudent.assignmentId] ||
          assignmentStudent.assignment.title ||
          "";
      }
    });
    this.logger.debug("Successfully assigned generated titles");
  }

  /**
   * Helper method to generate and assign titles to assignment subjects
   */
  private async enrichAssignmentSubjectsWithTitles(
    assignmentSubjects: AssignmentSubject[],
  ): Promise<void> {
    if (assignmentSubjects.length === 0) return;

    this.logger.debug(
      `Generating titles for ${assignmentSubjects.length} assignments`,
    );
    const assignmentIds = assignmentSubjects
      .map((as) => as.assignmentId)
      .filter(Boolean);
    const titles = await this.generateAssignmentTitles(assignmentIds);

    assignmentSubjects.forEach((assignmentSubject) => {
      if (assignmentSubject.assignment) {
        assignmentSubject.assignment.title =
          titles[assignmentSubject.assignmentId] ||
          assignmentSubject.assignment.title ||
          "";
      }
    });
    this.logger.debug("Successfully assigned generated titles");
  }

  private extractStudentNames(assignment: Assignment): string[] {
    if (!assignment.students?.length) {
      return [];
    }

    return assignment.students
      .filter((as) => as.student)
      .map((as) => `${as.student.firstName} ${as.student.lastName}`);
  }

  private getTutorName(
    assignment: Assignment,
    tutorMap: Map<string, User>,
  ): string {
    if (!assignment.tutorId) {
      return "Unknown Tutor";
    }

    const tutor = tutorMap.get(assignment.tutorId);
    return tutor ? `${tutor.firstName} ${tutor.lastName}` : "Unknown Tutor";
  }

  private extractSubjectNames(assignment: Assignment): string[] {
    if (!assignment.subjects?.length) {
      return [];
    }

    return assignment.subjects
      .filter((as) => as.subject)
      .map((as) => as.subject.name);
  }

  private buildTitle(
    studentNames: string[],
    tutorName: string,
    subjectNames: string[],
  ): string {
    const studentsStr =
      studentNames.length > 0 ? studentNames.join(", ") : "No students";
    const subjectsStr =
      subjectNames.length > 0 ? subjectNames.join(", ") : "No subjects";

    return `${studentsStr} with ${tutorName} for ${subjectsStr}`;
  }

  private createAssignmentMap(
    assignments: Assignment[],
  ): Map<string, Assignment> {
    const map = new Map<string, Assignment>();
    assignments.forEach((assignment) => map.set(assignment.id, assignment));
    return map;
  }

  private createTutorMap(tutors: User[]): Map<string, User> {
    const map = new Map<string, User>();
    tutors.forEach((tutor) => map.set(tutor.id, tutor));
    return map;
  }

  private async fetchTutorMap(
    assignments: Assignment[],
  ): Promise<Map<string, User>> {
    const tutorIds = [
      ...new Set(assignments.map((a) => a.tutorId).filter(Boolean)),
    ];

    this.logger.debug(`Fetching ${tutorIds.length} unique tutors in bulk`);
    const tutors = await this.userRepository.findByIds(tutorIds);
    this.logger.debug(`Fetched ${tutors.length} tutors in bulk`);

    return this.createTutorMap(tutors);
  }

  async generateAssignmentTitles(
    assignmentIds: string[],
  ): Promise<Record<string, string>> {
    this.logger.enter("generateAssignmentTitles");
    this.logger.debug(
      `Generating titles for ${assignmentIds.length} assignments`,
    );

    try {
      const titles: Record<string, string> = {};

      if (assignmentIds.length === 0) {
        this.logger.exit("generateAssignmentTitles");
        return titles;
      }

      // Bulk fetch assignments
      this.logger.debug("Fetching all assignments in bulk");
      const assignments =
        await this.assignmentRepository.findByIdsForTitles(assignmentIds);

      this.logger.debug(`Fetched ${assignments.length} assignments in bulk`);
      const assignmentMap = this.createAssignmentMap(assignments);
      const tutorMap = await this.fetchTutorMap(assignments);

      // Generate titles for all assignments
      for (const assignmentId of assignmentIds) {
        const assignment = assignmentMap.get(assignmentId);

        if (!assignment) {
          this.logger.warn(`Assignment not found with ID: ${assignmentId}`);
          titles[assignmentId] = "Assignment not found";
          continue;
        }

        const studentNames = this.extractStudentNames(assignment);
        const tutorName = this.getTutorName(assignment, tutorMap);
        const subjectNames = this.extractSubjectNames(assignment);

        titles[assignmentId] = this.buildTitle(
          studentNames,
          tutorName,
          subjectNames,
        );
      }
      this.logger.debug(
        `Successfully generated titles for ${Object.keys(titles).length} assignments`,
      );
      this.logger.exit("generateAssignmentTitles");
      return titles;
    } catch (error) {
      this.logger.error(`Error generating assignment titles`, error);
      this.logger.exit("generateAssignmentTitles");
      throw error;
    }
  }

  /**
   * Filters a single assignment based on user role
   * @param assignment - The assignment to filter
   * @param role - The user role
   * @returns Filtered assignment
   */
  private filterAssignmentByRole(
    assignment: Assignment | AssignmentResponseDto,
    role: UserType,
  ): Partial<Assignment> | Partial<AssignmentResponseDto> {
    return filterAssignmentByRole(assignment, role);
  }

  /**
   * Filters a list of assignments based on user role
   * @param assignments - Array of assignments to filter
   * @param role - The user role
   * @returns Array of filtered assignments
   */
  private filterAssignmentsByRole(
    assignments: Assignment[],
    role: UserType,
  ): Assignment[] {
    return assignments.map((assignment) =>
      filterAssignmentByRole(assignment, role),
    ) as Assignment[];
  }
}
