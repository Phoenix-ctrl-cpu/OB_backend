import { CustomLogger } from "@logger/custom-logger";
import { DatabaseErrorHandlerService } from "./database-error-handler.service";

/**
 * Base service class with common error handling and logging
 * Extend this class to avoid duplication of common service methods
 */
export abstract class BaseService {
  protected abstract logger: CustomLogger;
  protected abstract databaseErrorHandler: DatabaseErrorHandlerService;

  /**
   * Wraps a service method with common error handling and logging
   * This ensures consistent error handling across all services
   *
   * @param methodName - The name of the method being executed
   * @param operation - The async operation to execute
   * @returns The result of the operation
   * @throws The error after being processed by databaseErrorHandler
   */
  protected async executeWithErrorHandling<T>(
    methodName: string,
    operation: () => Promise<T>,
  ): Promise<T> {
    this.logger.enter(methodName);
    try {
      const result = await operation();
      return result;
    } catch (error: unknown) {
      const err = error as Error;
      const message =
        (err && typeof err.message === "string" && err.message) ||
        (typeof err === "string" ? err : "Unknown error");
      this.logger.error(`Error in ${methodName}: ${message}`, error);
      throw this.databaseErrorHandler.handleDatabaseError(
        error,
        methodName,
        this.constructor.name,
      );
    } finally {
      this.logger.exit(methodName);
    }
  }
}
