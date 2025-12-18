import { Injectable } from "@nestjs/common";
import { Repository, In } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { Assignment } from "@assignmentEntities/assignment.entity";
import { AssignmentSearchPaginationDto } from "@common/dto/pagination.dto";
import { BaseAssignmentRepository } from "./base-assignment.repository";
import { AssignmentStatus } from "@common/enums/assignment.enum";

@Injectable()
export class AssignmentRepository extends BaseAssignmentRepository<Assignment> {
  protected readonly logger = CustomLogger.create(AssignmentRepository.name);

  // Whitelist of allowed sortBy fields to prevent ordering injection
  private readonly ALLOWED_SORT_FIELDS = [
    "id",
    "title",
    "description",
    "tutorId",
    "status",
    "clientRate",
    "tutorRate",
    "isDeleted",
    "createdBy",
    "updatedBy",
    "createdAt",
    "updatedAt",
  ] as const;

  constructor(
    @InjectRepository(Assignment)
    protected readonly repository: Repository<Assignment>,
  ) {
    super();
  }

  /**
   * Validates sortBy field against whitelist
   * @param sortBy - The field to sort by
   * @returns The validated sortBy field or default "createdAt"
   */
  private validateSortBy(sortBy: string): string {
    if (
      this.ALLOWED_SORT_FIELDS.includes(
        sortBy as (typeof this.ALLOWED_SORT_FIELDS)[number],
      )
    ) {
      return sortBy;
    }
    this.logger.warn(
      `Invalid sortBy field '${sortBy}' provided. Falling back to 'createdAt'`,
    );
    return "createdAt";
  }

  async createAssignment(createData: Partial<Assignment>): Promise<Assignment> {
    // pId is now auto-generated at the database level
    const newAssignment = this.repository.create(createData);
    return await this.repository.save(newAssignment);
  }

  async findAll(): Promise<Assignment[]> {
    return await this.repository.find({
      where: { isDeleted: false, status: "active" },
      relations: [
        "students",
        "students.student",
        "subjects",
        "subjects.subject",
      ],
    });
  }

  async findById(id: string): Promise<Assignment | null> {
    return await this.repository.findOne({
      where: { id },
      relations: [
        "students",
        "students.student",
        "subjects",
        "subjects.subject",
      ],
    });
  }

  async findByIds(ids: string[]): Promise<Assignment[]> {
    if (ids.length === 0) {
      return [];
    }
    const assignments = await this.repository.find({
      where: { id: In(ids), isDeleted: false },
      relations: [
        "students",
        "students.student",
        "subjects",
        "subjects.subject",
      ],
    });
    return assignments;
  }

  /**
   * Optimized method to fetch assignments with minimal data needed for title generation
   * Only fetches required fields: id, tutorId, and related students/subjects with names
   */
  async findByIdsForTitles(ids: string[]): Promise<Assignment[]> {
    if (ids.length === 0) {
      return [];
    }

    const assignments = await this.repository
      .createQueryBuilder("assignment")
      .select(["assignment.id", "assignment.tutorId"])
      .leftJoin("assignment.students", "assignmentStudents")
      .addSelect([
        "assignmentStudents.assignmentId",
        "assignmentStudents.studentId",
      ])
      .leftJoin("assignmentStudents.student", "student")
      .addSelect(["student.id", "student.firstName", "student.lastName"])
      .leftJoin("assignment.subjects", "assignmentSubjects")
      .addSelect([
        "assignmentSubjects.assignmentId",
        "assignmentSubjects.subjectId",
      ])
      .leftJoin("assignmentSubjects.subject", "subject")
      .addSelect(["subject.id", "subject.name"])
      .where("assignment.id IN (:...ids)", { ids })
      .andWhere("assignment.isDeleted = :isDeleted", { isDeleted: false })
      .getMany();

    return assignments;
  }

  async findByIdForToggle(id: string): Promise<Assignment | null> {
    return await this.repository.findOne({
      where: { id, isDeleted: false },
      relations: [
        "students",
        "students.student",
        "subjects",
        "subjects.subject",
      ],
    });
  }

  async updateAssignment(
    id: string,
    updateData: Partial<Assignment>,
  ): Promise<Assignment | null> {
    await this.repository.update(id, updateData);
    return this.findById(id);
  }

  async deleteAssignment(id: string): Promise<void> {
    await this.repository.update(id, { isDeleted: true });
  }

  async findByTutorId(tutorId: string): Promise<Assignment[]> {
    return await this.repository.find({
      where: { tutorId, isDeleted: false },
      relations: [
        "tutor",
        "createdByUser",
        "updatedByUser",
        "students",
        "students.student",
        "subjects",
        "subjects.subject",
      ],
    });
  }

  async findByTutorIdPaginated(
    tutorId: string,
    queryDto: AssignmentSearchPaginationDto,
  ): Promise<[Assignment[], number]> {
    const { page, limit, sortBy, sortOrder } =
      this.getPaginationDefaults(queryDto);

    this.logger.debug(
      `Starting paginated query for tutor with params: ${JSON.stringify({
        tutorId,
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam: queryDto.searchParam || "none",
        createdFrom: queryDto.createdFrom || "none",
        createdTo: queryDto.createdTo || "none",
      })}`,
    );

    const baseConditions: Record<string, unknown> = {
      tutorId,
      isDeleted: false,
      status: queryDto.status || AssignmentStatus.ACTIVE,
    };

    const allowedSortFields = new Set<keyof Assignment>([
      "createdAt",
      "updatedAt",
      "title",
      "status",
      "tutorId",
    ]);
    const safeSortBy = allowedSortFields.has(sortBy as keyof Assignment)
      ? sortBy
      : "createdAt";
    const safeSortOrder: "ASC" | "DESC" = sortOrder === "DESC" ? "DESC" : "ASC";
    const order: Record<string, "ASC" | "DESC"> = {
      [safeSortBy]: safeSortOrder,
    };

    this.applyDateFilters(baseConditions, queryDto);
    const whereConditions = this.buildWhereConditions(
      baseConditions,
      queryDto,
      ["title", "description"],
    );
    const findOptions = this.buildFindOptions(
      whereConditions,
      page,
      limit,
      order,
      ["tutor", "students", "students.student", "subjects", "subjects.subject"],
    );

    const result = await this.repository.findAndCount(findOptions);
    this.logger.debug(
      `Query completed for tutor ${tutorId}. Found ${result[0].length} assignments out of ${result[1]} total`,
    );

    return result;
  }

  async findByStatus(status: string): Promise<Assignment[]> {
    return await this.repository.find({
      where: { status, isDeleted: false },
      relations: [
        "tutor",
        "createdByUser",
        "updatedByUser",
        "students",
        "students.student",
        "subjects",
        "subjects.subject",
      ],
    });
  }

  async findAndCountPaginated(
    queryDto: AssignmentSearchPaginationDto,
  ): Promise<[Assignment[], number]> {
    const { page, limit, sortBy, sortOrder } =
      this.getPaginationDefaults(queryDto);

    // Validate sortBy field against whitelist
    const validatedSortBy = this.validateSortBy(sortBy);

    this.logger.debug(
      `Starting paginated query with params: ${JSON.stringify({
        page,
        limit,
        sortBy: validatedSortBy,
        sortOrder,
        searchParam: queryDto.searchParam || "none",
        status: queryDto.status || "none",
        createdFrom: queryDto.createdFrom || "none",
        createdTo: queryDto.createdTo || "none",
      })}`,
    );

    const baseConditions: Record<string, unknown> = {
      isDeleted: false,
      status: queryDto.status,
    };

    const order: Record<string, "ASC" | "DESC"> = {
      [validatedSortBy]: sortOrder,
    };

    this.applyDateFilters(baseConditions, queryDto);
    const whereConditions = this.buildWhereConditions(
      baseConditions,
      queryDto,
      ["title", "description"],
    );
    const findOptions = this.buildFindOptions(
      whereConditions,
      page,
      limit,
      order,
      ["tutor", "students", "students.student", "subjects", "subjects.subject"],
    );

    const result = await this.repository.findAndCount(findOptions);
    this.logger.debug(
      `Query completed. Found ${result[0].length} assignments out of ${result[1]} total`,
    );

    return result;
  }

  async toggleAssignmentStatus(
    id: string,
    newStatus: string,
    updatedBy: string,
  ): Promise<Assignment | null> {
    this.logger.enter("toggleAssignmentStatus");
    this.logger.debug(
      `Toggling assignment status for ID: ${id} to: ${newStatus}`,
    );

    try {
      this.logger.debug(`Updating assignment status to '${newStatus}'`);
      const result = await this.repository.update(
        { id, isDeleted: false },
        { status: newStatus, updatedBy },
      );

      if (result.affected && result.affected > 0) {
        this.logger.debug(
          "Assignment status toggled successfully, fetching updated assignment",
        );
        const updatedAssignment = await this.repository.findOne({
          where: { id, isDeleted: false },
          relations: [
            "tutor",
            "students",
            "students.student",
            "subjects",
            "subjects.subject",
          ],
        });

        if (updatedAssignment) {
          this.logger.debug(
            `Assignment status toggled: ${updatedAssignment.title} (ID: ${updatedAssignment.id}, new status: ${updatedAssignment.status})`,
          );
        } else {
          this.logger.warn(
            "Assignment status toggled but could not fetch updated data",
          );
        }

        this.logger.exit("toggleAssignmentStatus");
        return updatedAssignment;
      } else {
        this.logger.warn(
          `No assignment found with ID: ${id} or assignment is already deleted`,
        );
        this.logger.exit("toggleAssignmentStatus");
        return null;
      }
    } catch (error) {
      this.logger.error(`Error toggling assignment status`, error);
      this.logger.exit("toggleAssignmentStatus");
      throw error;
    }
  }
}
