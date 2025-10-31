import { Injectable } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import { ParentRepository } from "./repositories/parent.repository";
import { StudentParentRepository } from "./repositories/student-parent.repository";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { ErrorCodes } from "@exception/error-codes";
import { PaginationConfig } from "@common/config/pagination.config";
import { PaginatedResponseDto } from "@common/dto/pagination.dto";
import {
  CreateParentDto,
  UpdateParentDto,
  ParentResponseDto,
  ParentWithStudentsResponseDto,
  ParentQueryDto,
} from "./dto/parent.dto";
import { Parent } from "./entities/parent.entity";

@Injectable()
export class ParentService {
  private readonly logger = CustomLogger.create(ParentService.name);

  constructor(
    private readonly parentRepository: ParentRepository,
    private readonly studentParentRepository: StudentParentRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  async createParent(
    data: CreateParentDto,
    createdBy?: string,
  ): Promise<ParentResponseDto> {
    this.logger.enter("createParent");
    this.logger.debug(
      `Creating parent with email: ${data.email}, createdBy: ${createdBy}`,
    );

    try {
      // Check if email is unique
      this.logger.debug(`Checking if email ${data.email} already exists`);
      const existingParent = await this.parentRepository.findByEmail(
        data.email,
      );
      if (existingParent) {
        this.logger.debug(`Email ${data.email} already exists`);
        throw new AppException(
          ErrorCodes.PARENT_ID_ALREADY_EXISTS,
          new CustomExceptionSource(this.constructor.name, "createParent"),
        );
      }

      this.logger.debug(`Creating parent with data: ${JSON.stringify(data)}`);
      const parent = await this.parentRepository.create({
        ...data,
        createdBy,
      });

      this.logger.debug(`Parent created successfully with ID: ${parent.id}`);
      this.logger.exit("createParent");
      return this.mapToResponseDto(parent);
    } catch (error) {
      this.logger.error("createParent", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "createParent",
        this.constructor.name,
      );
    }
  }

  async getAllParentsPaginated(
    query: ParentQueryDto,
  ): Promise<PaginatedResponseDto<ParentResponseDto>> {
    this.logger.enter("getAllParentsPaginated");
    this.logger.debug(
      `Getting paginated parents with query: ${JSON.stringify(query)}`,
    );

    try {
      const {
        page = PaginationConfig.DEFAULT_PAGE,
        limit = PaginationConfig.DEFAULT_LIMIT,
        sortBy = PaginationConfig.DEFAULT_SORT_BY,
        sortOrder = PaginationConfig.DEFAULT_SORT_ORDER,
        searchParam,
        createdFrom,
        createdTo,
      } = query;

      const result = await this.parentRepository.findPaginated({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam,
        createdFrom,
        createdTo,
      });

      const parents = result.data.map((parent) =>
        this.mapToResponseDto(parent),
      );

      this.logger.exit("getAllParentsPaginated");
      return {
        data: parents,
        total: result.total,
        page,
        limit,
        totalPages: Math.ceil(result.total / limit),
        hasNext: page < Math.ceil(result.total / limit),
        hasPrev: page > 1,
      };
    } catch (error) {
      this.logger.error("getAllParentsPaginated", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllParentsPaginated",
        this.constructor.name,
      );
    }
  }

  async getParentById(id: string): Promise<ParentResponseDto> {
    this.logger.enter("getParentById");
    this.logger.debug(`Getting parent by ID: ${id}`);

    try {
      const parent = await this.parentRepository.findById(id);
      if (!parent) {
        this.logger.debug(`Parent not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.PARENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "getParentById"),
        );
      }

      this.logger.debug(
        `Parent found: ${parent.firstName} ${parent.lastName} (${parent.email})`,
      );
      this.logger.exit("getParentById");
      return this.mapToResponseDto(parent);
    } catch (error) {
      this.logger.error("getParentById", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getParentById",
        this.constructor.name,
      );
    }
  }

  async getParentByEmail(email: string): Promise<ParentResponseDto> {
    this.logger.enter("getParentByEmail");
    this.logger.debug(`Getting parent by email: ${email}`);

    try {
      const parent = await this.parentRepository.findByEmail(email);
      if (!parent) {
        this.logger.debug(`Parent not found with email: ${email}`);
        throw new AppException(
          ErrorCodes.PARENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "getParentByEmail"),
        );
      }

      this.logger.debug(
        `Parent found: ${parent.firstName} ${parent.lastName} (${parent.email})`,
      );
      this.logger.exit("getParentByEmail");
      return this.mapToResponseDto(parent);
    } catch (error) {
      this.logger.error("getParentByEmail", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getParentByEmail",
        this.constructor.name,
      );
    }
  }

  async getParentWithStudents(
    id: string,
  ): Promise<ParentWithStudentsResponseDto> {
    this.logger.enter("getParentWithStudents");
    this.logger.debug(`Getting parent with students by ID: ${id}`);

    try {
      const parent = await this.parentRepository.findByIdWithStudents(id);
      if (!parent) {
        this.logger.debug(`Parent not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.PARENT_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "getParentWithStudents",
          ),
        );
      }

      this.logger.debug(
        `Parent found with ${parent.studentParents?.length || 0} students: ${parent.firstName} ${parent.lastName} (${parent.email})`,
      );
      this.logger.exit("getParentWithStudents");
      return this.mapToParentWithStudentsResponseDto(parent);
    } catch (error) {
      this.logger.error("getParentWithStudents", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "getParentWithStudents",
        this.constructor.name,
      );
    }
  }

  async updateParent(
    id: string,
    data: UpdateParentDto,
    updatedBy?: string,
  ): Promise<ParentResponseDto> {
    this.logger.enter("updateParent");

    try {
      const existingParent = await this.parentRepository.findById(id);
      if (!existingParent) {
        throw new AppException(
          ErrorCodes.PARENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "updateParent"),
        );
      }

      // Check if email is being updated and if it's unique
      if (data && "email" in data) {
        delete data.email;
      }

      const updatedParent = await this.parentRepository.update(id, {
        ...data,
        updatedBy,
      });

      this.logger.exit("updateParent");
      return this.mapToResponseDto(updatedParent);
    } catch (error) {
      this.logger.error("updateParent", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateParent",
        this.constructor.name,
      );
    }
  }

  async deleteParent(id: string): Promise<void> {
    this.logger.enter("deleteParent");
    this.logger.debug(`Deleting parent with ID: ${id}`);

    try {
      const parent = await this.parentRepository.findById(id);
      if (!parent) {
        this.logger.debug(`Parent not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.PARENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "deleteParent"),
        );
      }

      this.logger.debug(
        `Deleting parent: ${parent.firstName} ${parent.lastName} (${parent.email})`,
      );
      await this.parentRepository.delete(id);
      this.logger.debug(`Parent deleted successfully with ID: ${id}`);
      this.logger.exit("deleteParent");
    } catch (error) {
      this.logger.error("deleteParent", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "deleteParent",
        this.constructor.name,
      );
    }
  }

  async softDeleteParent(id: string): Promise<void> {
    this.logger.enter("softDeleteParent");
    this.logger.debug(`Soft deleting parent with ID: ${id}`);

    try {
      const parent = await this.parentRepository.findById(id);
      if (!parent) {
        this.logger.debug(`Parent not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.PARENT_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "softDeleteParent"),
        );
      }

      this.logger.debug(
        `Soft deleting parent: ${parent.firstName} ${parent.lastName} (${parent.email})`,
      );
      await this.parentRepository.softDelete(id);
      this.logger.debug(`Parent soft deleted successfully with ID: ${id}`);
      this.logger.exit("softDeleteParent");
    } catch (error) {
      this.logger.error("softDeleteParent", error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        "softDeleteParent",
        this.constructor.name,
      );
    }
  }

  private mapToResponseDto(parent: Parent): ParentResponseDto {
    return {
      id: parent.id,
      email: parent.email,
      firstName: parent.firstName,
      lastName: parent.lastName,
      street: parent.street,
      city: parent.city,
      state: parent.state,
      zip: parent.zip,
      mobilePhone: parent.mobilePhone,
      homePhone: parent.homePhone,
      workPhone: parent.workPhone,
      isDeleted: parent.isDeleted,
      createdAt: parent.createdAt,
      updatedAt: parent.updatedAt,
      createdBy: parent.createdBy,
      updatedBy: parent.updatedBy,
      students: parent.studentParents?.map((sp) => sp.student) || [],
    };
  }

  private mapToParentWithStudentsResponseDto(
    parent: Parent,
  ): ParentWithStudentsResponseDto {
    const baseDto = this.mapToResponseDto(parent);
    return {
      ...baseDto,
      students: parent.studentParents?.map((sp) => sp.student) || [],
    };
  }
}
