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
    page: number,
    limit: number,
    sortBy: string,
    sortOrder: "ASC" | "DESC",
    searchParam?: string,
    assignmentId?: string,
    createdFrom?: string,
    createdTo?: string,
    month?: string,
  ): Promise<[AssignmentSession[], number]> {
    this.logger.enter("findAndCountPaginated");
    this.logger.debug(
      `Starting paginated query with params: ${JSON.stringify({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam: searchParam || "none",
        assignmentId: assignmentId || "none",
        createdFrom: createdFrom || "none",
        createdTo: createdTo || "none",
        month: month || "none",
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

    // TODO: Need to add status filter

    // Add assignment filter if provided
    if (assignmentId) {
      baseConditions.assignmentId = assignmentId;
      this.logger.debug(`Added assignment filter: ${assignmentId}`);
    }

    // Add date range filters if provided
    if (createdFrom && createdTo) {
      baseConditions.createdAt = Between(
        new Date(createdFrom),
        new Date(createdTo + "T23:59:59.999Z"),
      );
      this.logger.debug(
        `Added date range filter: ${createdFrom} to ${createdTo}`,
      );
    } else if (createdFrom) {
      baseConditions.createdAt = MoreThanOrEqual(new Date(createdFrom));
      this.logger.debug(`Added date from filter: ${createdFrom}`);
    } else if (createdTo) {
      baseConditions.createdAt = LessThanOrEqual(
        new Date(createdTo + "T23:59:59.999Z"),
      );
      this.logger.debug(`Added date to filter: ${createdTo}`);
    }

    // Add month filter if provided
    if (month) {
      const [year, monthNum] = month.split("-");
      const startDate = new Date(parseInt(year), parseInt(monthNum) - 1, 1);
      const endDate = new Date(
        parseInt(year),
        parseInt(monthNum),
        0,
        23,
        59,
        59,
        999,
      );

      baseConditions.createdAt = Between(startDate, endDate);
      this.logger.debug(
        `Added month filter: ${month} (${startDate.toISOString()} to ${endDate.toISOString()})`,
      );
    }

    this.logger.debug(
      `Final base conditions: ${JSON.stringify(baseConditions)}`,
    );
    let whereConditions: FindManyOptions<AssignmentSession>["where"] =
      baseConditions;

    // Add search condition if provided - search in notes fields
    if (searchParam && searchParam.trim()) {
      this.logger.debug(
        `Adding search conditions for: "${searchParam.trim()}"`,
      );
      whereConditions = [
        {
          ...baseConditions,
          notes: ILike(`%${searchParam.trim()}%`),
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
}
