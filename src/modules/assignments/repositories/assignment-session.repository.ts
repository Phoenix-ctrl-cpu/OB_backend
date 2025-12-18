import { Injectable } from "@nestjs/common";
import { Repository, Between, FindOptionsWhere } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { AssignmentSession } from "@assignmentEntities/assignment-session.entity";
import { AppException } from "@exception/app.exception";
import { ErrorCodes } from "@exception/error-codes";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { AssignmentSessionSearchPaginationDto } from "@common/dto/pagination.dto";
import { BaseAssignmentRepository } from "./base-assignment.repository";

@Injectable()
export class AssignmentSessionRepository extends BaseAssignmentRepository<AssignmentSession> {
  protected readonly logger = CustomLogger.create(
    AssignmentSessionRepository.name,
  );

  // Whitelist of allowed sortBy fields to prevent ordering injection
  private readonly ALLOWED_SORT_FIELDS = [
    "id",
    "assignmentId",
    "tutorId",
    "date",
    "startTime",
    "endTime",
    "duration",
    "payment",
    "status",
    "notes",
    "isDeleted",
    "createdBy",
    "updatedBy",
    "createdAt",
    "updatedAt",
  ] as const;

  constructor(
    @InjectRepository(AssignmentSession)
    protected readonly repository: Repository<AssignmentSession>,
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

  async createAssignmentSession(
    createData: Partial<AssignmentSession>,
  ): Promise<AssignmentSession> {
    this.logger.enter("createAssignmentSession");
    this.logger.debug(
      `Creating assignment session with data: ${JSON.stringify(createData)}`,
    );

    try {
      // pId is now auto-generated at the database level
      const newSession = this.repository.create(createData);
      const savedSession = await this.repository.save(newSession);

      this.logger.debug(
        `Assignment session created successfully with ID: ${savedSession.id}, PID: ${savedSession.pId}`,
      );
      this.logger.exit("createAssignmentSession");
      return savedSession;
    } catch (error) {
      this.logger.error(`Error creating assignment session`, error);
      this.logger.exit("createAssignmentSession");
      throw error;
    }
  }

  async findById(id: string): Promise<AssignmentSession | null> {
    this.logger.enter("findById");
    this.logger.debug(`Fetching assignment session with ID: ${id}`);

    try {
      const session = await this.repository.findOne({
        where: { id, isDeleted: false },
        relations: ["assignment", "tutor", "createdByUser", "updatedByUser"],
      });

      if (session) {
        this.logger.debug(
          `Assignment session found: ${session.id} (status: ${session.status})`,
        );
      } else {
        this.logger.warn(`Assignment session not found with ID: ${id}`);
      }

      this.logger.exit("findById");
      return session;
    } catch (error) {
      this.logger.error(`Error fetching assignment session`, error);
      this.logger.exit("findById");
      throw error;
    }
  }

  async findSessionWithAssignmentDetails(
    id: string,
  ): Promise<AssignmentSession | null> {
    this.logger.enter("findSessionWithAssignmentDetails");
    this.logger.debug(`Fetching assignment session with ID: ${id}`);

    try {
      const session = await this.repository
        .createQueryBuilder("session")
        .leftJoinAndSelect("session.assignment", "assignment")
        .leftJoinAndSelect("session.tutor", "tutor")
        .leftJoinAndSelect("session.createdByUser", "createdByUser")
        .leftJoinAndSelect("session.updatedByUser", "updatedByUser")
        .leftJoinAndSelect("assignment.students", "assignmentStudents")
        .leftJoinAndSelect(
          "assignmentStudents.student",
          "student",
          "student.isDeleted = :notDeleted",
          { notDeleted: false },
        )
        .leftJoinAndSelect("assignment.subjects", "assignmentSubjects")
        .leftJoinAndSelect(
          "assignmentSubjects.subject",
          "subject",
          "subject.isDeleted = :notDeleted",
          { notDeleted: false },
        )
        .where("session.id = :id", { id })
        .andWhere("session.isDeleted = false")
        .getOne();

      if (session) {
        this.logger.debug(
          `Assignment session found: ${session.id} (status: ${session.status})`,
        );
      } else {
        this.logger.warn(`Assignment session not found with ID: ${id}`);
      }

      this.logger.exit("findById");
      return session;
    } catch (error) {
      this.logger.error(`Error fetching assignment session`, error);
      this.logger.exit("findById");
      throw error;
    }
  }

  async updateAssignmentSession(
    id: string,
    updateData: Partial<AssignmentSession>,
  ): Promise<AssignmentSession | null> {
    this.logger.enter("updateAssignmentSession");
    this.logger.debug(`Updating assignment session with ID: ${id}`);
    this.logger.debug(`Update data: ${JSON.stringify(updateData)}`);

    try {
      const result = await this.repository.update(
        { id, isDeleted: false },
        updateData,
      );

      this.logger.debug(`Update result: ${JSON.stringify(result)}`);

      if (result.affected && result.affected > 0) {
        this.logger.debug(
          "Assignment session updated successfully, fetching updated session",
        );
        const updatedSession = await this.repository.findOne({
          where: { id, isDeleted: false },
          relations: ["assignment", "tutor", "createdByUser", "updatedByUser"],
        });

        if (updatedSession) {
          this.logger.debug(
            `Updated assignment session: ${updatedSession.id} (status: ${updatedSession.status})`,
          );
        } else {
          this.logger.warn(
            "Assignment session updated but could not fetch updated data",
          );
        }

        this.logger.exit("updateAssignmentSession");
        return updatedSession;
      } else {
        this.logger.warn(
          `No assignment session found with ID: ${id} or session is already deleted`,
        );
        this.logger.exit("updateAssignmentSession");
        return null;
      }
    } catch (error) {
      this.logger.error(`Error updating assignment session`, error);
      this.logger.exit("updateAssignmentSession");
      throw error;
    }
  }

  async deleteAssignmentSession(
    id: string,
    updatedBy: string,
  ): Promise<boolean> {
    this.logger.enter("deleteAssignmentSession");
    this.logger.debug(`Soft deleting assignment session with ID: ${id}`);

    try {
      const result = await this.repository.update(
        { id, isDeleted: false },
        { isDeleted: true, updatedBy },
      );

      this.logger.debug(`Delete result: ${JSON.stringify(result)}`);

      if (result.affected && result.affected > 0) {
        this.logger.debug(
          `Assignment session soft deleted successfully with ID: ${id}`,
        );
        this.logger.exit("deleteAssignmentSession");
        return true;
      } else {
        this.logger.warn(
          `No assignment session found with ID: ${id} or session is already deleted`,
        );
        this.logger.exit("deleteAssignmentSession");
        return false;
      }
    } catch (error) {
      this.logger.error(`Error deleting assignment session`, error);
      this.logger.exit("deleteAssignmentSession");
      throw error;
    }
  }

  async findAndCountPaginated(
    queryDto: AssignmentSessionSearchPaginationDto,
  ): Promise<[AssignmentSession[], number]> {
    this.logger.enter("findAndCountPaginated");

    // Use 'date' as default sortBy for assignment sessions instead of 'createdAt'
    const paginationDefaults = this.getPaginationDefaults(queryDto);
    const sortBy = queryDto.sortBy || "date";
    const sortOrder = queryDto.sortOrder || "DESC";
    const { page, limit } = paginationDefaults;

    // Validate sortBy field against whitelist
    console.log("$$$$$$$$$$$$$$ before validateSortBy function", new Date().toISOString());
    const validatedSortBy = this.validateSortBy(sortBy);
    console.log("$$$$$$$$$$$$$$ after validateSortBy function", new Date().toISOString());

    this.logger.debug(
      `Starting paginated query with params: ${JSON.stringify({
        page,
        limit,
        sortBy: validatedSortBy,
        sortOrder,
        searchParam: queryDto.searchParam || "none",
        assignmentId: queryDto.assignmentId || "none",
        createdFrom: queryDto.createdFrom || "none",
        createdTo: queryDto.createdTo || "none",
        month: queryDto.month || "none",
        sessionMonth: queryDto.sessionMonth || "none",
      })}`,
    );

    // Build where clause with search parameter and filters
    console.log("$$$$$$$$$$$$$$ before buildBaseConditionsAndFilters function", new Date().toISOString());
    const baseConditions = this.buildBaseConditionsAndFilters(queryDto);
    console.log("$$$$$$$$$$$$$$ after buildBaseConditionsAndFilters function", new Date().toISOString());
    this.logger.debug(
      `All filters applied. Final base conditions: ${JSON.stringify(baseConditions)}`,
    );

    console.log("$$$$$$$$$$$$$$ before buildWhereConditions function", new Date().toISOString());
    const whereConditions = this.buildWhereConditions(
      baseConditions,
      queryDto,
      ["notes"],
    );
    console.log("$$$$$$$$$$$$$$ after buildWhereConditions function", new Date().toISOString());

    console.log("$$$$$$$$$$$$$$ before executeOptimizedPaginatedQuery function", new Date().toISOString());
    // Use optimized query builder approach for better performance
    const result = await this.executeOptimizedPaginatedQuery(
      whereConditions,
      validatedSortBy,
      sortOrder,
      page,
      limit,
    );

    console.log("$$$$$$$$$$$$$$ after executeOptimizedPaginatedQuery function", new Date().toISOString());
    this.logger.debug(
      `Query completed. Found ${result[0].length} assignment sessions out of ${result[1]} total`,
    );

    console.log("$$$$$$$$$$$$$$ after repository.findAndCount function", new Date().toISOString());
    return result;
  }

  async findByTutorIdPaginated(
    tutorId: string,
    queryDto: AssignmentSessionSearchPaginationDto,
  ): Promise<[AssignmentSession[], number]> {
    this.logger.enter("findByTutorIdPaginated");

    // Use 'date' as default sortBy for assignment sessions instead of 'createdAt'
    const paginationDefaults = this.getPaginationDefaults(queryDto);
    const sortBy = queryDto.sortBy || "date";
    const sortOrder = queryDto.sortOrder || "DESC";
    const { page, limit } = paginationDefaults;

    // Validate sortBy field against whitelist
    const safeSortBy = this.validateSortBy(sortBy);

    this.logger.debug(
      `Starting paginated query for tutor ${tutorId} with params: ${JSON.stringify(
        {
          page,
          limit,
          sortBy: safeSortBy,
          sortOrder,
          searchParam: queryDto.searchParam || "none",
          sessionMonth: queryDto.sessionMonth || "none",
        },
      )}`,
    );
    // Build order object - handle date field specially for proper sorting
    const order = this.buildOrderObject(safeSortBy, sortOrder);

    // Build where clause with tutor filter and date filters
    const baseConditions = this.buildBaseConditionsAndFilters(
      queryDto,
      tutorId,
    );
    this.logger.debug(
      `All filters applied. Final base conditions: ${JSON.stringify(baseConditions)}`,
    );

    const whereConditions = this.buildWhereConditions(
      baseConditions,
      queryDto,
      ["notes"],
    );

    // Use QueryBuilder for date sorting to ensure proper DESC ordering
    // This handles string dates (YYYY-MM-DD format) correctly
    if (safeSortBy === "date") {
      const result = await this.executeDateSortedQuery(
        whereConditions,
        safeSortBy,
        sortOrder,
        page,
        limit,
      );
      this.logger.exit("findByTutorIdPaginated");
      return result;
    }

    const findOptions = this.buildFindOptions(
      whereConditions,
      page,
      limit,
      order,
      ["assignment", "tutor", "createdByUser", "updatedByUser"],
    );

    const result = await this.repository.findAndCount(findOptions);
    this.logger.debug(
      `Query completed. Found ${result[0].length} assignment sessions out of ${result[1]} total for tutor ${tutorId}`,
    );

    this.logger.exit("findByTutorIdPaginated");
    return result;
  }

  /**
   * Applies month filter to base conditions (YYYY-MM format)
   * Filters by createdAt field
   */
  private applyMonthFilter(
    baseConditions: Record<string, unknown>,
    queryDto: AssignmentSessionSearchPaginationDto,
  ): void {
    if (queryDto.month) {
      const [year, monthNum] = queryDto.month.split("-");
      const startDate = new Date(
        Number.parseInt(year),
        Number.parseInt(monthNum) - 1,
        1,
      );
      const endDate = new Date(
        Number.parseInt(year),
        Number.parseInt(monthNum),
        0,
        23,
        59,
        59,
        999,
      );

      baseConditions.createdAt = Between(startDate, endDate);
      this.logger.debug(
        `Added month filter: ${queryDto.month} (${startDate.toISOString()} to ${endDate.toISOString()})`,
      );
    }
  }

  /**
   * Applies month filter to session date field (YYYY-MM format)
   * Filters by the session date field instead of createdAt
   */
  private applyMonthFilterToDate(
    baseConditions: Record<string, unknown>,
    queryDto: AssignmentSessionSearchPaginationDto,
  ): void {
    if (queryDto.month) {
      const [year, monthNum] = queryDto.month.split("-");
      const startDate = `${year}-${monthNum.padStart(2, "0")}-01`;
      const lastDay = new Date(
        Number.parseInt(year),
        Number.parseInt(monthNum),
        0,
      ).getDate();
      const endDate = `${year}-${monthNum.padStart(2, "0")}-${lastDay.toString().padStart(2, "0")}`;

      baseConditions.date = Between(startDate, endDate);
      this.logger.debug(
        `Added month filter to date field: ${queryDto.month} (${startDate} to ${endDate})`,
      );
    }
  }

  /**
   * Applies session month filter to base conditions (MM-YYYY format)
   */
  private applySessionMonthFilter(
    baseConditions: Record<string, unknown>,
    queryDto: AssignmentSessionSearchPaginationDto,
    validate: boolean = true,
  ): void {
    if (!queryDto.sessionMonth) {
      return;
    }

    if (validate) {
      const match = /^(\d{2})-(\d{4})$/.test(queryDto.sessionMonth);
      if (!match) {
        this.logger.error(
          `Invalid sessionMonth format: ${queryDto.sessionMonth}`,
        );
        throw new AppException(
          ErrorCodes.INVALID_DATA_FORMAT,
          new CustomExceptionSource(
            this.constructor.name,
            "findAndCountPaginated",
          ),
        );
      }
      const [monthNum, year] = queryDto.sessionMonth.split("-");
      const monthInt = Number.parseInt(monthNum, 10);
      const yearInt = Number.parseInt(year, 10);
      if (
        Number.isNaN(monthInt) ||
        Number.isNaN(yearInt) ||
        monthInt < 1 ||
        monthInt > 12 ||
        yearInt < 1000 ||
        yearInt > 9999
      ) {
        this.logger.error(
          `Invalid sessionMonth value. Month must be 01-12 and year must be 4 digits: ${queryDto.sessionMonth}`,
        );
        throw new AppException(
          ErrorCodes.INVALID_DATA_FORMAT,
          new CustomExceptionSource(
            this.constructor.name,
            "findAndCountPaginated",
          ),
        );
      }
    }

    const [monthNum, year] = queryDto.sessionMonth.split("-");
    const startDate = `${year}-${monthNum}-01`;
    const lastDay = new Date(
      Number.parseInt(year),
      Number.parseInt(monthNum),
      0,
    ).getDate();
    const endDate = `${year}-${monthNum}-${lastDay.toString().padStart(2, "0")}`;

    baseConditions.date = Between(startDate, endDate);
    this.logger.debug(
      `Added session month filter: ${queryDto.sessionMonth} (${startDate} to ${endDate})`,
    );
  }

  /**
   * Builds a QueryBuilder with common joins for assignment sessions
   */
  private buildQueryBuilderWithJoins() {
    return this.repository
      .createQueryBuilder("session")
      .leftJoinAndSelect("session.assignment", "assignment")
      .leftJoinAndSelect("session.tutor", "tutor")
      .leftJoinAndSelect("session.createdByUser", "createdByUser")
      .leftJoinAndSelect("session.updatedByUser", "updatedByUser");
  }

  /**
   * Applies where conditions to a QueryBuilder
   */
  private applyWhereConditions(
    queryBuilder: ReturnType<typeof this.buildQueryBuilderWithJoins>,
    whereConditions:
      | FindOptionsWhere<AssignmentSession>
      | FindOptionsWhere<AssignmentSession>[],
  ): void {
    if (Array.isArray(whereConditions)) {
      queryBuilder.where(whereConditions[0]);
      for (let i = 1; i < whereConditions.length; i++) {
        queryBuilder.orWhere(whereConditions[i]);
      }
    } else {
      queryBuilder.where(whereConditions);
    }
  }

  /**
   * Builds base conditions and applies filters (common logic for both paginated methods)
   */
  private buildBaseConditionsAndFilters(
    queryDto: AssignmentSessionSearchPaginationDto,
    tutorId?: string,
  ): Record<string, unknown> {
    const baseConditions: Record<string, unknown> = {
      isDeleted: false,
    };

    // Add tutor filter if provided
    if (tutorId) {
      baseConditions.tutorId = tutorId;
    }

    // Add assignment filter if provided
    if (queryDto.assignmentId) {
      baseConditions.assignmentId = queryDto.assignmentId;
      this.logger.debug(`Added assignment filter: ${queryDto.assignmentId}`);
    }

    // Apply date filters in priority order:
    // 1. createdFrom/createdTo (highest priority) - filters by createdAt
    // 2. month (only if createdFrom/createdTo not provided) - filters by session date field
    // 3. sessionMonth (filters by session date field, independent)
    if (queryDto.createdFrom || queryDto.createdTo) {
      // If createdFrom/createdTo are provided, use them (highest priority)
      this.applyDateFilters(baseConditions, queryDto);
      this.logger.debug(
        `Applied date filters (createdFrom/createdTo) - month filter will be ignored`,
      );
    } else if (queryDto.month) {
      // Apply month filter to session date field (not createdAt)
      this.applyMonthFilterToDate(baseConditions, queryDto);
      this.logger.debug(`Applied month filter to session date field`);
    }

    // sessionMonth filters by the 'date' field, so it's independent and always applied if provided
    this.applySessionMonthFilter(baseConditions, queryDto, !!tutorId);

    return baseConditions;
  }

  /**
   * Builds order object for non-date sorting
   */
  private buildOrderObject(
    validatedSortBy: string,
    sortOrder: "ASC" | "DESC",
  ): Record<string, "ASC" | "DESC"> {
    const order: Record<string, "ASC" | "DESC"> = {};
    if (validatedSortBy === "date") {
      // For date field, use raw SQL ordering to handle string dates properly
      // TypeORM will use the field name directly, which works for YYYY-MM-DD format
      order.date = sortOrder;
      // Also add a secondary sort by createdAt for consistent ordering when dates are equal
      order.createdAt = "DESC";
    } else {
      order[validatedSortBy] = sortOrder;
    }
    return order;
  }

  /**
   * Executes a date-sorted query with database-level pagination
   */
  private async executeDateSortedQuery(
    whereConditions:
      | FindOptionsWhere<AssignmentSession>
      | FindOptionsWhere<AssignmentSession>[],
    sortBy: string,
    sortOrder: "ASC" | "DESC",
    page: number,
    limit: number,
  ): Promise<[AssignmentSession[], number]> {
    const queryBuilder = this.buildQueryBuilderWithJoins();

    // Apply where conditions
    this.applyWhereConditions(queryBuilder, whereConditions);

    // Apply database-level sorting and pagination
    queryBuilder
      .orderBy(`session.${sortBy}`, sortOrder, "NULLS LAST")
      .addOrderBy("session.createdAt", "DESC") // Secondary sort for consistent ordering
      .skip((page - 1) * limit)
      .take(limit);

    const [paginatedSessions, total] = await queryBuilder.getManyAndCount();

    this.logger.debug(
      `Query completed. Found ${total} total sessions, sorted by date ${sortOrder}, returning page ${page} (${paginatedSessions.length} sessions)`,
    );

    return [paginatedSessions, total];
  }

  /**
   * Executes an optimized paginated query with selective field loading
   * Only fetches required fields from sessions and minimal related data
   * Field selection is conditional based on user type
   */
  private async executeOptimizedPaginatedQuery(
    whereConditions:
      | FindOptionsWhere<AssignmentSession>
      | FindOptionsWhere<AssignmentSession>[],
    sortBy: string,
    sortOrder: "ASC" | "DESC",
    page: number,
    limit: number,
  ): Promise<[AssignmentSession[], number]> {
    // Build base select fields
    const selectFields = [
      "session.id",
      "session.pId",
      "session.assignmentId",
      "session.tutorId",
      "session.date",
      "session.clientPayment",
      "session.tutorPayment",
      "session.startTime",
      "session.endTime",
      "session.duration",
      "session.notes",
      "session.createdAt",
    ];

    // Build query with selective field loading
    const queryBuilder = this.repository
      .createQueryBuilder("session")
      // Select only required session fields
      .select(selectFields)
      // Join assignment but only select required fields
      .leftJoin("session.assignment", "assignment")
      .addSelect([
        "assignment.id",
        "assignment.pId",
        "assignment.title",
        "assignment.clientRate",
        "assignment.tutorRate",
      ])
      // Join tutor but only select name fields
      .leftJoin("session.tutor", "tutor")
      .addSelect(["tutor.id", "tutor.firstName", "tutor.lastName"]);

    // Apply where conditions
    this.applyWhereConditions(queryBuilder, whereConditions);

    // Apply sorting
    queryBuilder
      .orderBy(`session.${sortBy}`, sortOrder, "NULLS LAST")
      .addOrderBy("session.createdAt", "DESC");

    // Apply pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [paginatedSessions, total] = await queryBuilder.getManyAndCount();

    this.logger.debug(
      `Optimized query completed. Found ${total} total sessions, returning page ${page} (${paginatedSessions.length} sessions)`,
    );

    return [paginatedSessions, total];
  }
}
