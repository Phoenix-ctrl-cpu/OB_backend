import {
  CustomException,
  AppError,
  ExceptionSource,
} from "./custom-exception.types";

/**
 * Custom exception class representing application-specific errors.
 *
 * @class
 * @extends {CustomException}
 */
export class AppException extends CustomException {
  public errorObj: Partial<AppError>;

  /**
   * Creates an instance of AppException.
   *
   * @constructor
   * @param {Partial<AppError>} error - Partial error information for the application exception.
   * @param {ExceptionSource | null} source - The source of the exception.
   * @param {any} [e] - Additional context or error details.
   */
  constructor(
    error: Partial<AppError>,
    source: ExceptionSource | null = null,
    e?: unknown,
  ) {
    // Ensure we have all required properties for AppError
    const completeError: AppError = {
      errorCode: error.errorCode || "UNKNOWN_ERROR",
      statusCode: error.statusCode || 500,
      errorMessage: error.errorMessage || "An unknown error occurred",
    };

    super(completeError, source, e);
    this.errorObj = error;
    Object.setPrototypeOf(this, AppException.prototype);
  }

  /**
   * Static factory method to create AppException instances
   */
  static create(
    error: Partial<AppError>,
    source: ExceptionSource | null = null,
    e?: unknown,
  ): AppException {
    return new AppException(error, source, e);
  }
}
