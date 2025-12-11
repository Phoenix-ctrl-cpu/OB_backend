import { Injectable } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import { IssueRepository } from "./repositories/issue.repository";
import { StudentsIssuesRepository } from "./repositories/students-issues.repository";
import { StudentRepository } from "@userRepositories/student.repository";
import { Issue } from "./entities/issue.entity";
import { StudentsIssues } from "./entities/students-issues.entity";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import {
  ISSUE_ASSIGNED_SUCCESSFULLY,
  ISSUE_REMOVED_SUCCESSFULLY,
} from "@message/error.messages";
import { JwtUser } from "@common/types/jwt-user.type";
import {
  IssueResponseDto,
  mapIssueToResponseDto,
  UpdateStudentIssuesDto,
} from "./dto/issue.dto";
import { PaginationConfig } from "@common/config/pagination.config";
import {
  PaginatedResponseDto,
  BaseSearchPaginationDto,
} from "@common/dto/pagination.dto";
import { CategoryService } from "../categories/category.service";
import { Transactional } from "typeorm-transactional";

@Injectable()
export class IssueService {
  private readonly logger = CustomLogger.create(IssueService.name);
  constructor(
    private readonly issueRepository: IssueRepository,
    private readonly categoryService: CategoryService,
    private readonly studentsIssuesRepository: StudentsIssuesRepository,
    private readonly studentRepository: StudentRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  async createIssue(
    data: Partial<Issue>,
    currentUser: JwtUser,
  ): Promise<Issue> {
    this.logger.enter("createIssue");
    this.logger.debug(
      `Creating issue with data: ${JSON.stringify({
        title: data.title,
        description: data.description,
        categoryId: data.categoryId,
        createdBy: currentUser.sub,
      })}`,
    );

    try {
      // Validate that the category exists
      this.logger.debug(`Validating category with ID: ${data.categoryId}`);
      const category = await this.categoryService.getCategoryById(
        data.categoryId,
      );
      if (!category) {
        this.logger.warn(`Category not found with ID: ${data.categoryId}`);
        throw new AppException(
          ErrorCodes.CATEGORY_NOT_FOUND as AppException,
          new CustomExceptionSource(this.constructor.name, "createIssue"),
        );
      }
      this.logger.debug(`Category validated: ${category.name}`);

      data.createdBy = currentUser.sub;
      this.logger.debug("Calling repository to create issue");
      const newIssue = await this.issueRepository.createIssue(data);
      this.logger.debug(`Issue created successfully with ID: ${newIssue.id}`);
      this.logger.exit("createIssue");
      return newIssue;
    } catch (error: unknown) {
      this.logger.error(
        `Error creating issue: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("createIssue");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "createIssue",
        this.constructor.name,
      );
    }
  }

  async getAllIssues(): Promise<Issue[]> {
    this.logger.enter("getAllIssues");
    this.logger.debug("Fetching all issues from repository");
    try {
      const issues = await this.issueRepository.findAll();
      this.logger.debug(`Retrieved ${issues.length} issues from repository`);
      this.logger.exit("getAllIssues");
      return issues;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting all issues: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllIssues");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllIssues",
        this.constructor.name,
      );
    }
  }

  async getAllIssuesPaginated(
    queryDto: BaseSearchPaginationDto,
  ): Promise<PaginatedResponseDto<IssueResponseDto>> {
    this.logger.enter("getAllIssuesPaginated");

    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

    this.logger.debug(
      `Fetching paginated issues with params: ${JSON.stringify({
        page,
        limit,
        sortBy: queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY,
        sortOrder: queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER,
        searchParam: queryDto.searchParam || "none",
      })}`,
    );

    try {
      this.logger.debug("Calling repository findAndCountPaginated method");
      const [issues, total] =
        await this.issueRepository.findAndCountPaginated(queryDto);

      this.logger.debug(
        `Repository returned ${issues.length} issues out of ${total} total`,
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

      this.logger.debug("Mapping issues to response DTOs");
      const result = {
        data: issues.map((issue: Issue) => mapIssueToResponseDto(issue)),
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      };

      this.logger.debug(
        `Returning ${result.data.length} issues for page ${page}`,
      );
      this.logger.exit("getAllIssuesPaginated");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting paginated issues: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllIssuesPaginated");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllIssuesPaginated",
        this.constructor.name,
      );
    }
  }

  async getIssueById(id: string): Promise<Issue | null> {
    this.logger.enter("getIssueById");
    this.logger.debug(`Fetching issue with ID: ${id}`);
    try {
      this.logger.debug("Calling repository to find issue by ID");
      const issue = await this.issueRepository.findById(id);
      if (!issue) {
        this.logger.warn(`Issue not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ISSUE_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "getIssueById"),
        );
      }
      this.logger.debug(`Issue found: ${issue.title} (ID: ${issue.id})`);
      this.logger.exit("getIssueById");
      return issue;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting issue by id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getIssueById");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getIssueById",
        this.constructor.name,
      );
    }
  }

  async updateIssue(
    id: string,
    data: Partial<Issue>,
    currentUser: JwtUser,
  ): Promise<Issue | null> {
    this.logger.enter("updateIssue");
    this.logger.debug(
      `Updating issue with ID: ${id} by user: ${currentUser.email} (${currentUser.type})`,
    );
    this.logger.debug(
      `Update data: ${JSON.stringify({
        title: data.title,
        description: data.description,
        categoryId: data.categoryId,
      })}`,
    );

    try {
      this.logger.debug("Checking if issue exists");
      const existingIssue = await this.issueRepository.findById(id);
      if (!existingIssue) {
        this.logger.warn(`Issue not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ISSUE_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "updateIssue"),
        );
      }
      this.logger.debug(
        `Issue found: ${existingIssue.title} (created by: ${existingIssue.createdBy})`,
      );

      // Validate category if provided
      if (data.categoryId) {
        this.logger.debug(`Validating category with ID: ${data.categoryId}`);
        const category = await this.categoryService.getCategoryById(
          data.categoryId,
        );
        if (!category) {
          this.logger.warn(`Category not found with ID: ${data.categoryId}`);
          throw new AppException(
            ErrorCodes.CATEGORY_NOT_FOUND as AppException,
            new CustomExceptionSource(this.constructor.name, "updateIssue"),
          );
        }
        this.logger.debug(`Category validated: ${category.name}`);
      }

      this.logger.debug("Checking user permissions for update");
      if (
        (currentUser.type ?? "").toLowerCase() === "admin" ||
        currentUser.sub === existingIssue.createdBy
      ) {
        this.logger.debug("User has permission to update issue");
        data.updatedBy = currentUser.sub;
        this.logger.debug("Calling repository to update issue");
        const updatedIssue = await this.issueRepository.updateIssue(id, data);
        this.logger.debug(`Issue updated successfully: ${updatedIssue.title}`);
        this.logger.exit("updateIssue");
        return updatedIssue;
      } else {
        this.logger.warn(
          `User ${currentUser.email} lacks permission to update issue ${id}`,
        );
        throw new AppException(
          ErrorCodes.INSUFFICIENT_PERMISSIONS,
          new CustomExceptionSource(this.constructor.name, "updateIssue"),
        );
      }
    } catch (error: unknown) {
      this.logger.error(
        `Error updating issue: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateIssue");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateIssue",
        this.constructor.name,
      );
    }
  }

  async deleteIssue(id: string, currentUser: JwtUser): Promise<void> {
    this.logger.enter("deleteIssue");
    this.logger.debug(
      `Deleting issue with ID: ${id} by user: ${currentUser.email} (${currentUser.type})`,
    );

    try {
      this.logger.debug("Checking if issue exists");
      const existingIssue = await this.issueRepository.findById(id);
      if (!existingIssue) {
        this.logger.warn(`Issue not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.ISSUE_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "deleteIssue"),
        );
      }
      this.logger.debug(
        `Issue found: ${existingIssue.title} (created by: ${existingIssue.createdBy})`,
      );

      // Check if issue is assigned to any students
      this.logger.debug("Checking if issue is assigned to any students");
      const assignedStudents =
        await this.studentsIssuesRepository.findIssueStudents(id);
      if (assignedStudents && assignedStudents.length > 0) {
        this.logger.warn(
          `Cannot delete issue ${id} - it is assigned to ${assignedStudents.length} student(s)`,
        );
        throw new AppException(
          ErrorCodes.ISSUE_ASSIGNED_TO_STUDENTS,
          new CustomExceptionSource(this.constructor.name, "deleteIssue"),
        );
      }
      this.logger.debug(
        "Issue is not assigned to any students, proceeding with deletion",
      );

      this.logger.debug("Calling repository to soft delete issue");
      await this.issueRepository.deleteIssue(id);
      this.logger.debug(
        `Issue soft deleted successfully: ${existingIssue.title}`,
      );
      this.logger.exit("deleteIssue");
    } catch (error: unknown) {
      this.logger.error(
        `Error deleting issue: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("deleteIssue");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "deleteIssue",
        this.constructor.name,
      );
    }
  }

  async getIssuesByCategory(categoryId: string): Promise<Issue[]> {
    this.logger.enter("getIssuesByCategory");
    this.logger.debug(`Fetching issues for category ID: ${categoryId}`);
    try {
      // Validate that the category exists
      const category = await this.categoryService.getCategoryById(categoryId);
      if (!category) {
        this.logger.warn(`Category not found with ID: ${categoryId}`);
        throw new AppException(
          ErrorCodes.CATEGORY_NOT_FOUND as AppException,
          new CustomExceptionSource(
            this.constructor.name,
            "getIssuesByCategory",
          ),
        );
      }

      const issues = await this.issueRepository.findByCategory(categoryId);
      this.logger.debug(`Found ${issues.length} issues in category`);
      this.logger.exit("getIssuesByCategory");
      return issues;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting issues by category: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getIssuesByCategory");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getIssuesByCategory",
        this.constructor.name,
      );
    }
  }

  // Student-Issue relationship methods
  async assignIssueToStudent(
    issueId: string,
    studentId: string,
    createdBy?: string,
  ): Promise<{ success: boolean; message: string }> {
    this.logger.enter("assignIssueToStudent");
    try {
      // Check if issue exists
      const issue = await this.issueRepository.findById(issueId);
      if (!issue) {
        throw new AppException(
          ErrorCodes.ISSUE_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "assignIssueToStudent",
          ),
        );
      }

      // Check if assignment already exists
      const existingAssignment =
        await this.studentsIssuesRepository.findAssignment(studentId, issueId);
      if (existingAssignment) {
        throw new AppException(
          ErrorCodes.ISSUE_ALREADY_ASSIGNED,
          new CustomExceptionSource(
            this.constructor.name,
            "assignIssueToStudent",
          ),
        );
      }

      await this.studentsIssuesRepository.assignIssueToStudent(
        studentId,
        issueId,
        createdBy,
      );

      this.logger.exit("assignIssueToStudent");
      return {
        success: true,
        message: ISSUE_ASSIGNED_SUCCESSFULLY,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error assigning issue to student: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("assignIssueToStudent");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "assignIssueToStudent",
        this.constructor.name,
      );
    }
  }

  async removeIssueFromStudent(
    issueId: string,
    studentId: string,
  ): Promise<{ success: boolean; message: string }> {
    this.logger.enter("removeIssueFromStudent");
    try {
      // Check if assignment exists
      const existingAssignment =
        await this.studentsIssuesRepository.findAssignment(studentId, issueId);
      if (!existingAssignment) {
        throw new AppException(
          ErrorCodes.ISSUE_NOT_ASSIGNED,
          new CustomExceptionSource(
            this.constructor.name,
            "removeIssueFromStudent",
          ),
        );
      }

      await this.studentsIssuesRepository.removeIssueFromStudent(
        studentId,
        issueId,
      );

      this.logger.exit("removeIssueFromStudent");
      return {
        success: true,
        message: ISSUE_REMOVED_SUCCESSFULLY,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error removing issue from student: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("removeIssueFromStudent");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "removeIssueFromStudent",
        this.constructor.name,
      );
    }
  }

  async getStudentIssues(studentId: string): Promise<StudentsIssues[]> {
    this.logger.enter("getStudentIssues");
    try {
      const studentIssues =
        await this.studentsIssuesRepository.getIssuesByStudent(studentId);
      this.logger.exit("getStudentIssues");
      return studentIssues;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting student issues: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getStudentIssues");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getStudentIssues",
        this.constructor.name,
      );
    }
  }

  async getIssueStudents(issueId: string): Promise<StudentsIssues[]> {
    this.logger.enter("getIssueStudents");
    try {
      const issueStudents =
        await this.studentsIssuesRepository.getStudentsByIssue(issueId);
      this.logger.exit("getIssueStudents");
      return issueStudents;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting issue students: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getIssueStudents");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getIssueStudents",
        this.constructor.name,
      );
    }
  }

  @Transactional()
  async updateStudentIssues(
    studentId: string,
    updateDto: UpdateStudentIssuesDto,
    createdBy?: string,
  ): Promise<{ success: boolean; message: string; issues: StudentsIssues[] }> {
    this.logger.enter("updateStudentIssues");
    this.logger.debug(
      `Updating issues for student ${studentId} with ${updateDto.issueIds.length} issues`,
    );

    try {
      // Verify student exists
      const student = await this.studentRepository.findById(studentId);
      if (!student) {
        throw new AppException(
          ErrorCodes.STUDENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "updateStudentIssues",
          ),
        );
      }

      // Verify all issues exist
      const issuePromises = updateDto.issueIds.map((issueId) =>
        this.issueRepository.findById(issueId),
      );
      const issues = await Promise.all(issuePromises);

      const invalidIssues = issues
        .map((issue, index) => (issue ? null : updateDto.issueIds[index]))
        .filter(Boolean);

      if (invalidIssues.length > 0) {
        this.logger.warn(`Invalid issue IDs: ${invalidIssues.join(", ")}`);
        throw new AppException(
          ErrorCodes.ISSUE_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "updateStudentIssues",
          ),
        );
      }

      // Delete all existing issue assignments for the student
      this.logger.debug(
        `Deleting all existing issue assignments for student ${studentId}`,
      );
      await this.studentsIssuesRepository.deleteAllByStudentId(studentId);

      // Create new assignments
      this.logger.debug(
        `Creating ${updateDto.issueIds.length} new issue assignments`,
      );
      const createPromises = updateDto.issueIds.map((issueId) =>
        this.studentsIssuesRepository.assignIssueToStudent(
          studentId,
          issueId,
          createdBy,
        ),
      );

      const newAssignments = await Promise.all(createPromises);

      this.logger.info(`Successfully updated issues for student ${studentId}`);
      this.logger.exit("updateStudentIssues");

      return {
        success: true,
        message: "Student issues updated successfully",
        issues: newAssignments,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error updating student issues: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateStudentIssues");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateStudentIssues",
        this.constructor.name,
      );
    }
  }
}
