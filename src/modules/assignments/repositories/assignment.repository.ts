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
import { Assignment } from "@assignmentEntities/assignment.entity";

interface FindByTutorIdPaginatedParams {
  tutorId: string;
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
  searchParam?: string;
  createdFrom?: string;
  createdTo?: string;
}

@Injectable()
export class AssignmentRepository {
  protected readonly logger = CustomLogger.create(AssignmentRepository.name);

  constructor(
    @InjectRepository(Assignment)
    private readonly assignmentRepository: Repository<Assignment>,
  ) {}

  async createAssignment(createData: Partial<Assignment>): Promise<Assignment> {
    const newAssignment = this.assignmentRepository.create(createData);
    return await this.assignmentRepository.save(newAssignment);
  }

  async findAll(): Promise<Assignment[]> {
    return await this.assignmentRepository.find({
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
    return await this.assignmentRepository.findOne({
      where: { id, isDeleted: false, status: "active" },
      relations: [
        "students",
        "students.student",
        "subjects",
        "subjects.subject",
      ],
    });
  }

  async findByIdForToggle(id: string): Promise<Assignment | null> {
    return await this.assignmentRepository.findOne({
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
    await this.assignmentRepository.update(id, updateData);
    return this.findById(id);
  }

  async deleteAssignment(id: string): Promise<void> {
    await this.assignmentRepository.update(id, { isDeleted: true });
  }

  async findByTutorId(tutorId: string): Promise<Assignment[]> {
    return await this.assignmentRepository.find({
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
    params: FindByTutorIdPaginatedParams,
  ): Promise<[Assignment[], number]> {
    this.logger.debug(
      `Starting paginated query for tutor with params: ${JSON.stringify({
        tutorId: params.tutorId,
        page: params.page,
        limit: params.limit,
        sortBy: params.sortBy,
        sortOrder: params.sortOrder,
        searchParam: params.searchParam || "none",
        createdFrom: params.createdFrom || "none",
        createdTo: params.createdTo || "none",
      })}`,
    );

    const skip = (params.page - 1) * params.limit;
    const allowedSortFields = new Set<keyof Assignment>([
      "createdAt",
      "updatedAt",
      "title",
      "status",
      "tutorId",
    ]);
    const safeSortBy = allowedSortFields.has(params.sortBy as keyof Assignment)
      ? params.sortBy
      : "createdAt";
    const safeSortOrder: "ASC" | "DESC" =
      params.sortOrder === "DESC" ? "DESC" : "ASC";
    const order: Record<string, "ASC" | "DESC"> = {
      [safeSortBy]: safeSortOrder,
    };

    this.logger.debug(
      `Calculated skip: ${skip}, order: ${JSON.stringify(order)}`,
    );

    const baseConditions: Record<string, unknown> = {
      tutorId: params.tutorId,
      isDeleted: false,
    };
    this.logger.debug(
      `Initial base conditions: ${JSON.stringify(baseConditions)}`,
    );

    // Add date range filters if provided
    if (params.createdFrom && params.createdTo) {
      baseConditions.createdAt = Between(
        new Date(params.createdFrom),
        new Date(params.createdTo + "T23:59:59.999Z"),
      );
      this.logger.debug(
        `Added date range filter: ${params.createdFrom} to ${params.createdTo}`,
      );
    } else if (params.createdFrom) {
      baseConditions.createdAt = MoreThanOrEqual(new Date(params.createdFrom));
      this.logger.debug(`Added date from filter: ${params.createdFrom}`);
    } else if (params.createdTo) {
      baseConditions.createdAt = LessThanOrEqual(
        new Date(params.createdTo + "T23:59:59.999Z"),
      );
      this.logger.debug(`Added date to filter: ${params.createdTo}`);
    }

    this.logger.debug(
      `Final base conditions: ${JSON.stringify(baseConditions)}`,
    );
    let whereConditions: FindManyOptions<Assignment>["where"] = baseConditions;

    // Add search condition if provided - search in title and description fields
    if (params.searchParam?.trim()) {
      this.logger.debug(
        `Adding search conditions for: "${params.searchParam.trim()}"`,
      );
      whereConditions = [
        {
          ...baseConditions,
          title: ILike(`%${params.searchParam.trim()}%`),
        },
        {
          ...baseConditions,
          description: ILike(`%${params.searchParam.trim()}%`),
        },
      ];
      this.logger.debug(
        `Search conditions applied: ${JSON.stringify(whereConditions)}`,
      );
    } else {
      this.logger.debug(
        "No search parameter provided, using base conditions only",
      );
    }

    const findOptions: FindManyOptions<Assignment> = {
      skip,
      take: params.limit,
      order,
      where: whereConditions,
      relations: [
        "tutor",
        "students",
        "students.student",
        "subjects",
        "subjects.subject",
      ],
    };

    this.logger.debug(
      `Executing findAndCount with options: ${JSON.stringify({
        skip: findOptions.skip,
        take: findOptions.take,
        order: findOptions.order,
        relations: findOptions.relations,
      })}`,
    );

    const result = await this.assignmentRepository.findAndCount(findOptions);
    this.logger.debug(
      `Query completed for tutor ${params.tutorId}. Found ${result[0].length} assignments out of ${result[1]} total`,
    );

    return result;
  }

  async findByStatus(status: string): Promise<Assignment[]> {
    return await this.assignmentRepository.find({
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
    page: number,
    limit: number,
    sortBy: string,
    sortOrder: "ASC" | "DESC",
    searchParam?: string,
    createdFrom?: string,
    createdTo?: string,
  ): Promise<[Assignment[], number]> {
    this.logger.debug(
      `Starting paginated query with params: ${JSON.stringify({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam: searchParam || "none",
        createdFrom: createdFrom || "none",
        createdTo: createdTo || "none",
      })}`,
    );

    const skip = (page - 1) * limit;
    const order = {};
    order[sortBy] = sortOrder;

    this.logger.debug(
      `Calculated skip: ${skip}, order: ${JSON.stringify(order)}`,
    );

    // Build where clause with search parameter and date filters
    // Only show active assignments that are not deleted
    const baseConditions: Record<string, unknown> = {
      isDeleted: false,
      status: "active",
    };
    this.logger.debug(
      `Initial base conditions: ${JSON.stringify(baseConditions)}`,
    );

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

    this.logger.debug(
      `Final base conditions: ${JSON.stringify(baseConditions)}`,
    );
    let whereConditions: FindManyOptions<Assignment>["where"] = baseConditions;

    // Add search condition if provided - search in title and description fields
    if (searchParam?.trim()) {
      this.logger.debug(
        `Adding search conditions for: "${searchParam.trim()}"`,
      );
      whereConditions = [
        {
          ...baseConditions,
          title: ILike(`%${searchParam.trim()}%`),
        },
        {
          ...baseConditions,
          description: ILike(`%${searchParam.trim()}%`),
        },
      ];
      this.logger.debug(
        `Search conditions applied: ${JSON.stringify(whereConditions)}`,
      );
    } else {
      this.logger.debug(
        "No search parameter provided, using base conditions only",
      );
    }

    const findOptions: FindManyOptions<Assignment> = {
      skip,
      take: limit,
      order,
      where: whereConditions,
      relations: [
        "tutor",
        "students",
        "students.student",
        "subjects",
        "subjects.subject",
      ],
    };

    this.logger.debug(
      `Executing findAndCount with options: ${JSON.stringify({
        skip: findOptions.skip,
        take: findOptions.take,
        order: findOptions.order,
        relations: findOptions.relations,
      })}`,
    );

    const result = await this.assignmentRepository.findAndCount(findOptions);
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
      const result = await this.assignmentRepository.update(
        { id, isDeleted: false },
        { status: newStatus, updatedBy },
      );

      this.logger.debug(`Update result: ${JSON.stringify(result)}`);

      if (result.affected && result.affected > 0) {
        this.logger.debug(
          "Assignment status toggled successfully, fetching updated assignment",
        );
        const updatedAssignment = await this.assignmentRepository.findOne({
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
