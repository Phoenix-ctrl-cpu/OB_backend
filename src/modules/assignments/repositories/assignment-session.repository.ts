import { Injectable } from "@nestjs/common";
import {
  Repository,
  FindManyOptions,
  ILike,
  Between,
  MoreThanOrEqual,
  LessThanOrEqual,
} from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { AssignmentSession } from "@assignmentEntities/assignment-session.entity";
import { AppException } from "@exception/app.exception";
import { ErrorCodes } from "@exception/error-codes";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { AssignmentSessionSearchPaginationDto } from "@common/dto/pagination.dto";
import { PaginationConfig } from "@common/config/pagination.config";

@Injectable()
export class AssignmentSessionRepository {
  protected readonly logger = CustomLogger.create(
    AssignmentSessionRepository.name,
  );

  constructor(
    @InjectRepository(AssignmentSession)
    private readonly assignmentSessionRepository: Repository<AssignmentSession>,
  ) {}

  async createAssignmentSession(
    createData: Partial<AssignmentSession>,
  ): Promise<AssignmentSession> {
    this.logger.enter("createAssignmentSession");
    this.logger.debug(
      `Creating assignment session with data: ${JSON.stringify(createData)}`,
    );

    try {
      const newSession = this.assignmentSessionRepository.create(createData);
      const savedSession =
        await this.assignmentSessionRepository.save(newSession);

      this.logger.debug(
        `Assignment session created successfully with ID: ${savedSession.id}`,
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
      const session = await this.assignmentSessionRepository.findOne({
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
      const result = await this.assignmentSessionRepository.update(
        { id, isDeleted: false },
        updateData,
      );

      this.logger.debug(`Update result: ${JSON.stringify(result)}`);

      if (result.affected && result.affected > 0) {
        this.logger.debug(
          "Assignment session updated successfully, fetching updated session",
        );
        const updatedSession = await this.assignmentSessionRepository.findOne({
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
      const result = await this.assignmentSessionRepository.update(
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

    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;
    const sortBy = queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY;
    const sortOrder = queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER;

    this.logger.debug(
      `Starting paginated query with params: ${JSON.stringify({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam: queryDto.searchParam || "none",
        assignmentId: queryDto.assignmentId || "none",
        createdFrom: queryDto.createdFrom || "none",
        createdTo: queryDto.createdTo || "none",
        month: queryDto.month || "none",
        sessionMonth: queryDto.sessionMonth || "none",
      })}`,
    );

    const skip = (page - 1) * limit;
    const order = {};
    order[sortBy] = sortOrder;

    this.logger.debug(
      `Calculated skip: ${skip}, order: ${JSON.stringify(order)}`,
    );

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

    // Add date range filters if provided
    if (queryDto.createdFrom && queryDto.createdTo) {
      baseConditions.createdAt = Between(
        new Date(queryDto.createdFrom),
        new Date(queryDto.createdTo + "T23:59:59.999Z"),
      );
      this.logger.debug(
        `Added date range filter: ${queryDto.createdFrom} to ${queryDto.createdTo}`,
      );
    } else if (queryDto.createdFrom) {
      baseConditions.createdAt = MoreThanOrEqual(
        new Date(queryDto.createdFrom),
      );
      this.logger.debug(`Added date from filter: ${queryDto.createdFrom}`);
    } else if (queryDto.createdTo) {
      baseConditions.createdAt = LessThanOrEqual(
        new Date(queryDto.createdTo + "T23:59:59.999Z"),
      );
      this.logger.debug(`Added date to filter: ${queryDto.createdTo}`);
    }

    // Add month filter if provided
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

    // Add session month filter if provided (MM-YYYY format, filters by session date field)
    if (queryDto.sessionMonth) {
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
        this.logger.error(`
          Invalid sessionMonth value. Month must be 01-12 and year must be 4 digits: ${queryDto.sessionMonth}`);
        throw new AppException(
          ErrorCodes.INVALID_DATA_FORMAT,
          new CustomExceptionSource(
            this.constructor.name,
            "findAndCountPaginated",
          ),
        );
      }
      const startDate = `${year}-${monthNum}-01`;
      const lastDay = new Date(yearInt, monthInt, 0).getDate();
      const endDate = `${year}-${monthNum}-${lastDay.toString().padStart(2, "0")}`;

      baseConditions.date = Between(startDate, endDate);
      this.logger.debug(
        `Added session month filter: ${queryDto.sessionMonth} (${startDate} to ${endDate})`,
      );
    }

    this.logger.debug(
      `Final base conditions: ${JSON.stringify(baseConditions)}`,
    );
    let whereConditions: FindManyOptions<AssignmentSession>["where"] =
      baseConditions;

    // Add search condition if provided - search in notes fields
    if (queryDto.searchParam?.trim()) {
      this.logger.debug(
        `Adding search conditions for: "${queryDto.searchParam.trim()}"`,
      );
      whereConditions = [
        {
          ...baseConditions,
          notes: ILike(`%${queryDto.searchParam.trim()}%`),
        },
      ];
    }

    const findOptions: FindManyOptions<AssignmentSession> = {
      where: whereConditions,
      skip,
      take: limit,
      order,
      relations: ["assignment", "tutor", "createdByUser", "updatedByUser"],
    };

    this.logger.debug(
      `Final find options: ${JSON.stringify({
        where: findOptions.where,
        skip: findOptions.skip,
        take: findOptions.take,
        order: findOptions.order,
        relations: findOptions.relations,
      })}`,
    );

    const result =
      await this.assignmentSessionRepository.findAndCount(findOptions);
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

    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;
    const sortBy = queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY;
    const sortOrder = queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER;

    this.logger.debug(
      `Starting paginated query for tutor ${tutorId} with params: ${JSON.stringify(
        {
          page,
          limit,
          sortBy,
          sortOrder,
          searchParam: queryDto.searchParam || "none",
          sessionMonth: queryDto.sessionMonth || "none",
        },
      )}`,
    );

    const skip = (page - 1) * limit;
    const allowedSortColumns = new Set<keyof AssignmentSession>([
      "createdAt",
      "updatedAt",
      "date",
      "startTime",
      "endTime",
      "duration",
      "status",
      "payment",
      "assignmentId",
      "tutorId",
      "id",
    ]);
    const order: Record<string, "ASC" | "DESC"> = {};
    const safeSortBy = allowedSortColumns.has(sortBy as keyof AssignmentSession)
      ? sortBy
      : "createdAt";
    order[safeSortBy] = sortOrder;

    this.logger.debug(
      `Calculated skip: ${skip}, order: ${JSON.stringify(order)}`,
    );

    // Build where clause with tutor filter and date filters
    const baseConditions: Record<string, unknown> = {
      isDeleted: false,
      tutorId: tutorId,
    };
    this.logger.debug(
      `Initial base conditions: ${JSON.stringify(baseConditions)}`,
    );

    // Add session month filter if provided (MM-YYYY format, filters by session date field)
    if (queryDto.sessionMonth) {
      const [monthNum, year] = queryDto.sessionMonth.split("-");
      // Convert MM-YYYY to YYYY-MM-DD format for date range
      const startDate = `${year}-${monthNum}-01`;
      // Get the last day of the month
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

    this.logger.debug(
      `Final base conditions: ${JSON.stringify(baseConditions)}`,
    );
    let whereConditions: FindManyOptions<AssignmentSession>["where"] =
      baseConditions;

    // Add search condition if provided - search in notes fields
    if (queryDto.searchParam?.trim()) {
      this.logger.debug(
        `Adding search conditions for: "${queryDto.searchParam.trim()}"`,
      );
      whereConditions = [
        {
          ...baseConditions,
          notes: ILike(`%${queryDto.searchParam.trim()}%`),
        },
      ];
    }

    const findOptions: FindManyOptions<AssignmentSession> = {
      where: whereConditions,
      skip,
      take: limit,
      order,
      relations: ["assignment", "tutor", "createdByUser", "updatedByUser"],
    };

    this.logger.debug(
      `Final find options: ${JSON.stringify({
        where: findOptions.where,
        skip: findOptions.skip,
        take: findOptions.take,
        order: findOptions.order,
        relations: findOptions.relations,
      })}`,
    );

    const result =
      await this.assignmentSessionRepository.findAndCount(findOptions);
    this.logger.debug(
      `Query completed. Found ${result[0].length} assignment sessions out of ${result[1]} total for tutor ${tutorId}`,
    );

    this.logger.exit("findByTutorIdPaginated");
    return result;
  }
}
