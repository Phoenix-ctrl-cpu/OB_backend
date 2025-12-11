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
    if (!(error instanceof QueryFailedError)) {
      throw error;
    }

    const errorCode = (error as QueryFailedError & { code: string }).code;
    const exceptionSource = new CustomExceptionSource(serviceName, operation);

    // Handle specific error codes
    switch (errorCode) {
      case "23503": // Foreign key constraint violations
        throw new AppException(
          ErrorCodes.RELATED_DATA_CONSTRAINT,
          exceptionSource,
        );
      case "23505": // Unique constraint violations
        this.handleUniqueConstraintViolation(
          error as QueryFailedError<Error>,
          exceptionSource,
        );
        break;
      case "23502": // Not null constraint violations
        throw new AppException(
          ErrorCodes.MISSING_REQUIRED_DATA,
          exceptionSource,
        );
      case "23514": // Check constraint violations
        throw new AppException(ErrorCodes.INVALID_DATA_FORMAT, exceptionSource);
    }

    // Handle connection errors
    if (this.isConnectionError(error.message)) {
      throw new AppException(
        ErrorCodes.DATABASE_CONNECTION_ERROR,
        exceptionSource,
      );
    }

    // Handle generic database errors
    throw new AppException(ErrorCodes.DATABASE_ERROR, exceptionSource);
  }

  /**
   * Handle unique constraint violations with specific error codes based on constraint type
   */
  private handleUniqueConstraintViolation(
    error: QueryFailedError,
    exceptionSource: CustomExceptionSource,
  ): never {
    const constraintName = this.extractConstraintName(error.message);

    if (this.isEmailConstraint(constraintName)) {
      throw new AppException(ErrorCodes.DUPLICATE_ENTRY_EMAIL, exceptionSource);
    }

    if (constraintName.includes("subjects_name_key")) {
      throw new AppException(
        ErrorCodes.SUBJECT_ALREADY_EXISTS,
        exceptionSource,
      );
    }

    // Fallback to generic duplicate entry error
    throw new AppException(ErrorCodes.DUPLICATE_ENTRY, exceptionSource);
  }

  /**
   * Extract constraint name from error message
   */
  private extractConstraintName(errorMessage: string): string {
    const regex = /constraint\s+"([^"]+)"/i;
    const constraintMatch = regex.exec(errorMessage.toLowerCase());
    return constraintMatch ? constraintMatch[1].toLowerCase() : "";
  }

  /**
   * Check if constraint is an email constraint
   */
  private isEmailConstraint(constraintName: string): boolean {
    const emailConstraints = [
      "users_email_key",
      "students_email_key",
      "parents_email_key",
    ];
    return emailConstraints.includes(constraintName);
  }

  /**
   * Check if error message indicates a connection error
   */
  private isConnectionError(errorMessage: string): boolean {
    const lowerMessage = errorMessage.toLowerCase();
    return (
      lowerMessage.includes("connection") || lowerMessage.includes("timeout")
    );
  }
}
