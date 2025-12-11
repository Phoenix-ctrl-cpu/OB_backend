import { Injectable } from "@nestjs/common";
import { Repository, Between } from "typeorm";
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
    const validatedSortBy = this.validateSortBy(sortBy);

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

    // Build order object - handle date field specially for proper sorting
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

    // Build where clause with search parameter and filters
    const baseConditions: Record<string, unknown> = {
      isDeleted: false,
    };
    this.logger.debug(
      `Initial base conditions: ${JSON.stringify(baseConditions)}`,
    );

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
    this.applySessionMonthFilter(baseConditions, queryDto, true);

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
    if (validatedSortBy === "date") {
      const queryBuilder = this.repository
        .createQueryBuilder("session")
        .leftJoinAndSelect("session.assignment", "assignment")
        .leftJoinAndSelect("session.tutor", "tutor")
        .leftJoinAndSelect("session.createdByUser", "createdByUser")
        .leftJoinAndSelect("session.updatedByUser", "updatedByUser");

      // Apply where conditions - QueryBuilder accepts FindOptionsWhere format
      if (Array.isArray(whereConditions)) {
        queryBuilder.where(whereConditions[0]);
        for (let i = 1; i < whereConditions.length; i++) {
          queryBuilder.orWhere(whereConditions[i]);
        }
      } else {
        queryBuilder.where(whereConditions);
      }

      // Fetch ALL matching results first (without pagination) so we can sort properly
      const allResults = await queryBuilder.getManyAndCount();
      const [allSessions, total] = allResults;

      const sortedSessions = [...allSessions].sort((a, b) => {
        // Handle NULL dates - put them at the end
        if (!a.date && !b.date) return 0;
        if (!a.date) return 1; // NULL dates go to the end
        if (!b.date) return -1; // NULL dates go to the end

        // Convert to comparable strings (YYYY-MM-DD format) for reliable comparison
        const getDateString = (
          date: Date | string | null | undefined,
        ): string => {
          if (!date) return "";
          if (date instanceof Date) {
            // Convert Date to YYYY-MM-DD string using UTC to avoid timezone issues
            const year = date.getUTCFullYear();
            const month = String(date.getUTCMonth() + 1).padStart(2, "0");
            const day = String(date.getUTCDate()).padStart(2, "0");
            return `${year}-${month}-${day}`;
          }
          if (typeof date === "string") {
            // Extract YYYY-MM-DD part (remove time if present)
            const datePart = date.includes("T") ? date.split("T")[0] : date;
            return datePart || "";
          }
          return String(date);
        };

        const dateAStr = getDateString(a.date);
        const dateBStr = getDateString(b.date);

        // DESC order: newer dates first (Dec 8 "2025-12-08" before Dec 7 "2025-12-07")
        // JavaScript sort: if compare(a, b) returns positive, b comes before a
        // For DESC: we want "2025-12-08" (b) before "2025-12-07" (a)
        // Direct string comparison: "2025-12-08" > "2025-12-07" is true
        // So we return positive when b > a to put b before a
        if (dateBStr > dateAStr) {
          return 1; // b is newer, return positive so b comes before a
        }
        if (dateBStr < dateAStr) {
          return -1; // a is newer, return negative so a comes before b
        }
        return 0; // Equal dates
      });

      // Apply pagination AFTER sorting
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedSessions = sortedSessions.slice(startIndex, endIndex);

      this.logger.debug(
        `Query completed. Found ${total} total sessions, sorted by date DESC, returning page ${page} (${paginatedSessions.length} sessions from index ${startIndex} to ${endIndex})`,
      );
      return [paginatedSessions, total];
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
      `Query completed. Found ${result[0].length} assignment sessions out of ${result[1]} total`,
    );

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
    const order: Record<string, "ASC" | "DESC"> = {};
    if (safeSortBy === "date") {
      // For date field, use raw SQL ordering to handle string dates properly
      // TypeORM will use the field name directly, which works for YYYY-MM-DD format
      order.date = sortOrder;
      // Also add a secondary sort by createdAt for consistent ordering when dates are equal
      order.createdAt = "DESC";
    } else {
      order[safeSortBy] = sortOrder;
    }

    // Build where clause with tutor filter and date filters
    const baseConditions: Record<string, unknown> = {
      isDeleted: false,
      tutorId: tutorId,
    };
    this.logger.debug(
      `Initial base conditions: ${JSON.stringify(baseConditions)}`,
    );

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
    this.applySessionMonthFilter(baseConditions, queryDto, false);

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
      const queryBuilder = this.repository
        .createQueryBuilder("session")
        .leftJoinAndSelect("session.assignment", "assignment")
        .leftJoinAndSelect("session.tutor", "tutor")
        .leftJoinAndSelect("session.createdByUser", "createdByUser")
        .leftJoinAndSelect("session.updatedByUser", "updatedByUser");

      // Apply where conditions - QueryBuilder accepts FindOptionsWhere format
      if (Array.isArray(whereConditions)) {
        queryBuilder.where(whereConditions[0]);
        for (let i = 1; i < whereConditions.length; i++) {
          queryBuilder.orWhere(whereConditions[i]);
        }
      } else {
        queryBuilder.where(whereConditions);
      }

      // Fetch ALL matching results first (without pagination) so we can sort properly
      const allResults = await queryBuilder.getManyAndCount();
      const [allSessions, total] = allResults;

      // Sort ALL results by date DESC (newest dates first: Dec 8, Dec 7, Dec 6, etc.)
      // Dates come as strings in YYYY-MM-DD format, so we can compare them directly
      // this.logger.debug(
      //   `Before sorting: First 3 dates are: ${allSessions.slice(0, 3).map((s) => s.date).join(", ")}`,
      // );
      const sortedSessions = [...allSessions].sort((a, b) => {
        // Handle NULL dates - put them at the end
        if (!a.date && !b.date) return 0;
        if (!a.date) return 1; // NULL dates go to the end
        if (!b.date) return -1; // NULL dates go to the end

        // Convert to comparable strings (YYYY-MM-DD format) for reliable comparison
        const getDateString = (
          date: Date | string | null | undefined,
        ): string => {
          if (!date) return "";
          if (date instanceof Date) {
            // Convert Date to YYYY-MM-DD string using toISOString() and extracting date part
            return date.toISOString().split("T")[0];
          }
          if (typeof date === "string") {
            // Extract YYYY-MM-DD part (remove time if present)
            const datePart = date.includes("T") ? date.split("T")[0] : date;
            return datePart || "";
          }
          return String(date);
        };

        const dateAStr = getDateString(a.date);
        const dateBStr = getDateString(b.date);

        // DESC order: newer dates first (Dec 8 "2025-12-08" before Dec 7 "2025-12-07")
        // JavaScript sort: if compare(a, b) returns positive, b comes before a
        // For DESC: we want "2025-12-08" (b) before "2025-12-07" (a)
        // Direct string comparison: "2025-12-08" > "2025-12-07" is true
        // So we return positive when b > a to put b before a
        if (dateBStr > dateAStr) {
          return 1; // b is newer, return positive so b comes before a
        }
        if (dateBStr < dateAStr) {
          return -1; // a is newer, return negative so a comes before b
        }
        return 0; // Equal dates
      });

      // Apply pagination AFTER sorting
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedSessions = sortedSessions.slice(startIndex, endIndex);

      this.logger.debug(
        `Query completed. Found ${total} total sessions for tutor ${tutorId}, sorted by date DESC, returning page ${page} (${paginatedSessions.length} sessions from index ${startIndex} to ${endIndex})`,
      );
      this.logger.exit("findByTutorIdPaginated");
      return [paginatedSessions, total];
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
}
