import { Injectable } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import { UserDetailsRepository } from "./repositories/user-details.repository";
import { UserDetails } from "@userDetailsEntities/user-details.entity";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import {
  USER_DETAILS_NOT_FOUND,
  USER_DETAILS_ALREADY_EXISTS,
  INVALID_DATE_OF_BIRTH,
  INVALID_HOURLY_RATE,
} from "@message/error.messages";
import {
  CreateUserDetailsDto,
  UpdateUserDetailsDto,
} from "./dto/user-details.dto";

@Injectable()
export class UserDetailsService {
  private readonly logger = CustomLogger.create(UserDetailsService.name);
  constructor(
    private readonly userDetailsRepository: UserDetailsRepository,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
  ) {}

  async createUserDetails(data: CreateUserDetailsDto): Promise<UserDetails> {
    this.logger.enter("createUserDetails");
    this.logger.debug(
      `Creating user details for user: ${data.userId} with data: ${JSON.stringify(
        {
          userId: data.userId,
          dateOfBirth: data.dateOfBirth,
          hourlyRate: data.hourlyRate,
          notes: data.notes ? "provided" : "not provided",
        },
      )}`,
    );

    try {
      // Check if user details already exist for this user
      this.logger.debug(
        `Checking if user details already exist for user: ${data.userId}`,
      );
      const existingUserDetails = await this.userDetailsRepository.findByUserId(
        data.userId,
      );
      if (existingUserDetails) {
        this.logger.warn(`User details already exist for user: ${data.userId}`);
        throw new AppException(
          ErrorCodes.BAD_REQUEST_ERROR,
          new CustomExceptionSource(this.constructor.name, "createUserDetails"),
          USER_DETAILS_ALREADY_EXISTS,
        );
      }
      this.logger.debug(
        `No existing user details found for user: ${data.userId}`,
      );

      // Convert dateOfBirth from string to Date if provided
      const userDetailsData: CreateUserDetailsDto = { ...data };
      if (data.dateOfBirth) {
        this.logger.debug(`Validating date of birth: ${data.dateOfBirth}`);
        const dob = new Date(data.dateOfBirth);
        const today = new Date();
        if (dob > today) {
          this.logger.warn(
            `Invalid date of birth: ${data.dateOfBirth} (future date)`,
          );
          throw new AppException(
            ErrorCodes.BAD_REQUEST_ERROR,
            new CustomExceptionSource(
              this.constructor.name,
              "createUserDetails",
            ),
            INVALID_DATE_OF_BIRTH,
          );
        }
        userDetailsData.dateOfBirth = dob.toISOString();
        this.logger.debug(
          `Date of birth validated and converted: ${userDetailsData.dateOfBirth}`,
        );
      }

      // Validate hourly rate if provided
      if (data.hourlyRate !== undefined) {
        this.logger.debug(`Validating hourly rate: ${data.hourlyRate}`);
        if (data.hourlyRate < 0) {
          this.logger.warn(
            `Invalid hourly rate: ${data.hourlyRate} (negative value)`,
          );
          throw new AppException(
            ErrorCodes.BAD_REQUEST_ERROR,
            new CustomExceptionSource(
              this.constructor.name,
              "createUserDetails",
            ),
            INVALID_HOURLY_RATE,
          );
        }
        this.logger.debug(`Hourly rate validated: ${data.hourlyRate}`);
      }

      this.logger.debug("Calling repository to create user details");
      const newUserDetails = await this.userDetailsRepository.createUserDetails(
        userDetailsData as unknown as Partial<UserDetails>,
      );
      this.logger.debug(
        `User details created successfully with ID: ${newUserDetails.id}`,
      );
      this.logger.exit("createUserDetails");
      return newUserDetails;
    } catch (error: unknown) {
      this.logger.error(
        `Error creating user details: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("createUserDetails");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "createUserDetails",
        this.constructor.name,
      );
    }
  }

  async getUserDetailsByUserId(userId: string): Promise<UserDetails | null> {
    this.logger.enter("getUserDetailsByUserId");
    this.logger.debug(`Retrieving user details for user: ${userId}`);

    try {
      this.logger.debug("Calling repository to find user details by user ID");
      const userDetails = await this.userDetailsRepository.findByUserId(userId);
      if (!userDetails) {
        this.logger.warn(`User details not found for user: ${userId}`);
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "getUserDetailsByUserId",
          ),
          USER_DETAILS_NOT_FOUND,
        );
      }
      this.logger.debug(
        `User details found for user: ${userId} (ID: ${userDetails.id})`,
      );
      this.logger.exit("getUserDetailsByUserId");
      return userDetails;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting user details by user ID: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getUserDetailsByUserId");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getUserDetailsByUserId",
        this.constructor.name,
      );
    }
  }

  async updateUserDetails(
    id: string,
    data: UpdateUserDetailsDto,
  ): Promise<UserDetails | null> {
    this.logger.enter("updateUserDetails");
    this.logger.debug(
      `Updating user details with ID: ${id} with data: ${JSON.stringify({
        dateOfBirth: data.dateOfBirth,
        hourlyRate: data.hourlyRate,
        notes: data.notes ? "provided" : "not provided",
      })}`,
    );

    try {
      // Check if user details exist
      this.logger.debug(`Checking if user details exist with ID: ${id}`);
      const existingUserDetails = await this.userDetailsRepository.findById(id);
      if (!existingUserDetails) {
        this.logger.warn(`User details not found with ID: ${id}`);
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "updateUserDetails"),
          USER_DETAILS_NOT_FOUND,
        );
      }
      this.logger.debug(
        `User details found: ${existingUserDetails.id} for user: ${existingUserDetails.userId}`,
      );

      // Convert dateOfBirth from string to Date if provided
      const userDetailsData: UpdateUserDetailsDto = { ...data };
      if (data.dateOfBirth) {
        this.logger.debug(`Validating date of birth: ${data.dateOfBirth}`);
        const dob = new Date(data.dateOfBirth);
        const today = new Date();
        if (dob > today) {
          this.logger.warn(
            `Invalid date of birth: ${data.dateOfBirth} (future date)`,
          );
          throw new AppException(
            ErrorCodes.BAD_REQUEST_ERROR,
            new CustomExceptionSource(
              this.constructor.name,
              "updateUserDetails",
            ),
            INVALID_DATE_OF_BIRTH,
          );
        }
        userDetailsData.dateOfBirth = dob.toISOString();
        this.logger.debug(
          `Date of birth validated and converted: ${userDetailsData.dateOfBirth}`,
        );
      }

      // Validate hourly rate if provided
      if (data.hourlyRate !== undefined) {
        this.logger.debug(`Validating hourly rate: ${data.hourlyRate}`);
        if (data.hourlyRate < 0) {
          this.logger.warn(
            `Invalid hourly rate: ${data.hourlyRate} (negative value)`,
          );
          throw new AppException(
            ErrorCodes.BAD_REQUEST_ERROR,
            new CustomExceptionSource(
              this.constructor.name,
              "updateUserDetails",
            ),
            INVALID_HOURLY_RATE,
          );
        }
        this.logger.debug(`Hourly rate validated: ${data.hourlyRate}`);
      }

      this.logger.debug("Calling repository to update user details");
      const updatedUserDetails =
        await this.userDetailsRepository.updateUserDetails(
          id,
          userDetailsData as unknown as Partial<UserDetails>,
        );
      this.logger.debug(
        `User details updated successfully: ${updatedUserDetails.id}`,
      );
      this.logger.exit("updateUserDetails");
      return updatedUserDetails;
    } catch (error: unknown) {
      this.logger.error(
        `Error updating user details: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateUserDetails");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateUserDetails",
        this.constructor.name,
      );
    }
  }
}
