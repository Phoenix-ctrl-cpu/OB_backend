import { Injectable } from "@nestjs/common";
import { QueryFailedError } from "typeorm";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";

/**
 * Shared service for handling database errors consistently across all services
 */
@Injectable()
export class DatabaseErrorHandlerService {
  /**
   * Handle database errors and convert them to user-friendly exceptions
   * @param error - The caught error
   * @param operation - The operation name for logging context
   * @param serviceName - The service class name for logging context
   * @throws AppException with appropriate error code
   */
  handleDatabaseError(
    error: unknown,
    operation: string,
    serviceName: string,
  ): never {
    if (error instanceof QueryFailedError) {
      const errorCode = (error.driverError as { code?: string }).code;

      // Handle foreign key constraint violations
      if (errorCode === "23503") {
        throw new AppException(
          ErrorCodes.RELATED_DATA_CONSTRAINT,
          new CustomExceptionSource(serviceName, operation),
        );
      }

      // Handle unique constraint violations
      if (errorCode === "23505") {
        throw new AppException(
          ErrorCodes.DUPLICATE_ENTRY,
          new CustomExceptionSource(serviceName, operation),
        );
      }

      // Handle not null constraint violations
      if (errorCode === "23502") {
        throw new AppException(
          ErrorCodes.MISSING_REQUIRED_DATA,
          new CustomExceptionSource(serviceName, operation),
        );
      }

      // Handle check constraint violations
      if (errorCode === "23514") {
        throw new AppException(
          ErrorCodes.INVALID_DATA_FORMAT,
          new CustomExceptionSource(serviceName, operation),
        );
      }

      // Handle connection errors
      const errorMessage = error.message.toLowerCase();
      if (
        errorMessage.includes("connection") ||
        errorMessage.includes("timeout")
      ) {
        throw new AppException(
          ErrorCodes.DATABASE_CONNECTION_ERROR,
          new CustomExceptionSource(serviceName, operation),
        );
      }

      // Handle generic database errors
      throw new AppException(
        ErrorCodes.DATABASE_ERROR,
        new CustomExceptionSource(serviceName, operation),
      );
    }

    // Re-throw the original error if it's not a database error
    throw error;
  }
}
