import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { AssignmentSubject } from "@assignmentEntities/assignment-subject.entity";
import { AssignmentSearchPaginationDto } from "@common/dto/pagination.dto";
import { PaginationConfig } from "@common/config/pagination.config";
import { CustomLogger } from "@logger/custom-logger";
import { BaseAssignmentRepository } from "./base-assignment.repository";

@Injectable()
export class AssignmentSubjectRepository extends BaseAssignmentRepository<AssignmentSubject> {
  protected logger = CustomLogger.create(AssignmentSubjectRepository.name);

  constructor(
    @InjectRepository(AssignmentSubject)
    protected readonly repository: Repository<AssignmentSubject>,
  ) {
    super();
  }

  // Whitelist of allowed sortBy fields for security
  private readonly ALLOWED_SORT_FIELDS = [
    "createdAt",
    "updatedAt",
    "id",
  ] as const;

  /**
   * Validates the sortBy field against whitelist
   */
  private validateSortBy(sortBy: string): string {
    const validatedField = this.ALLOWED_SORT_FIELDS.includes(
      sortBy as (typeof this.ALLOWED_SORT_FIELDS)[number],
    )
      ? sortBy
      : PaginationConfig.DEFAULT_SORT_BY;

    if (validatedField !== sortBy) {
      this.logger.warn(
        `Invalid sortBy field "${sortBy}" replaced with default "${validatedField}"`,
      );
    }

    return validatedField;
  }

  async createAssignmentSubject(
    createData: Partial<AssignmentSubject>,
  ): Promise<AssignmentSubject> {
    const newAssignmentSubject = this.repository.create(createData);
    return await this.repository.save(newAssignmentSubject);
  }

  async findAll(): Promise<AssignmentSubject[]> {
    return await this.repository.find({
      relations: ["assignment", "subject", "createdByUser", "updatedByUser"],
    });
  }

  async findById(id: string): Promise<AssignmentSubject | null> {
    return await this.repository.findOne({
      where: { id },
      relations: ["assignment", "subject", "createdByUser", "updatedByUser"],
    });
  }

  async updateAssignmentSubject(
    id: string,
    updateData: Partial<AssignmentSubject>,
  ): Promise<AssignmentSubject | null> {
    await this.repository.update(id, updateData);
    return this.findById(id);
  }

  async deleteAssignmentSubject(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async findByAssignmentId(assignmentId: string): Promise<AssignmentSubject[]> {
    return await this.repository.find({
      where: { assignmentId },
      relations: ["assignment", "subject", "createdByUser", "updatedByUser"],
    });
  }

  async findBySubjectId(subjectId: string): Promise<AssignmentSubject[]> {
    return await this.repository.find({
      where: { subjectId },
      relations: [
        "assignment",
        "subject",
        "createdByUser",
        "updatedByUser",
        "assignment.tutor",
        "assignment.students",
        "assignment.students.student",
      ],
    });
  }

  async findByAssignmentAndSubject(
    assignmentId: string,
    subjectId: string,
  ): Promise<AssignmentSubject | null> {
    return await this.repository.findOne({
      where: { assignmentId, subjectId },
      relations: ["assignment", "subject", "createdByUser", "updatedByUser"],
    });
  }

  /**
   * Find assignment subjects by subject ID with pagination
   * Optimized with selective field loading for better performance
   */
  async findBySubjectIdPaginated(
    subjectId: string,
    queryDto: AssignmentSearchPaginationDto,
  ): Promise<[AssignmentSubject[], number]> {
    const { page, limit, sortBy, sortOrder } =
      this.getPaginationDefaults(queryDto);

    // Validate sortBy field against whitelist
    const validatedSortBy = this.validateSortBy(sortBy);

    this.logger.debug(
      `Starting paginated query for subject ID: ${subjectId} with params: ${JSON.stringify(
        {
          page,
          limit,
          sortBy: validatedSortBy,
          sortOrder,
          searchParam: queryDto.searchParam || "none",
          status: queryDto.status || "none",
          createdFrom: queryDto.createdFrom || "none",
          createdTo: queryDto.createdTo || "none",
        },
      )}`,
    );

    const skip = (page - 1) * limit;

    // Build query with QueryBuilder for optimized field selection
    const queryBuilder = this.repository
      .createQueryBuilder("assignmentSubject")
      .select([
        // AssignmentSubject fields
        "assignmentSubject.id",
        "assignmentSubject.assignmentId",
        "assignmentSubject.createdAt",
      ])
      // Assignment relation - only essential fields
      .leftJoin("assignmentSubject.assignment", "assignment")
      .addSelect([
        "assignment.id",
        "assignment.pId",
        "assignment.status",
        "assignment.createdAt",
      ])
      // Assignment Students relation - essential fields
      .leftJoin("assignment.students", "assignmentStudents")
      .addSelect([
        "assignmentStudents.id",
        "assignmentStudents.studentId",
        "assignmentStudents.assignmentId",
      ])
      // Student relation - only name fields
      .leftJoin("assignmentStudents.student", "student")
      .addSelect(["student.id", "student.firstName", "student.lastName"])
      .where("assignmentSubject.subjectId = :subjectId", { subjectId });

    // Add status filter if provided
    queryBuilder.andWhere("assignment.status = :status", {
      status: queryDto.status || "active",
    });
    this.logger.debug(
      `Added assignment status filter: ${queryDto.status || "active"}`,
    );

    // Add sorting
    queryBuilder.orderBy(`assignmentSubject.${validatedSortBy}`, sortOrder);

    // Add pagination
    queryBuilder.skip(skip).take(limit);

    // Execute query with count
    const [result, total] = await queryBuilder.getManyAndCount();

    this.logger.debug(
      `Query completed. Found ${result.length} assignment subjects out of ${total} total`,
    );

    return [result, total];
  }
}
