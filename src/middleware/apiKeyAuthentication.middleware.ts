import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { AuthenticateApiKey, ExceptionSource } from "../app.config";
import { CustomLogger } from "@logger/custom-logger";

@Injectable()
/**
 * ApiKeyAuthenticationMiddleware class responsible for handling API Key authentication in NestJS.
 * @class
 */
export class ApiKeyAuthenticationMiddleware implements NestMiddleware {
  private readonly logger = CustomLogger.create(
    ApiKeyAuthenticationMiddleware.name,
  );

  /**
   * Middleware function to handle API Key authentication.
   * @function
   * @name use
   * @param {Request} req - The incoming request object.
   * @param {Response} res - The response object.
   * @param {NextFunction} next - The next function to call in the middleware chain.
   * @throws {AppException} Throws a AppException if there's an authentication error.
   */
  use(req: Request, res: Response, next: NextFunction) {
    this.logger.debug(
      `API Key Authentication middleware processing request to: ${req.method} ${req.path}`,
    );

    // Extract the API secret key from the request header
    const apiSecretKey = this.extractSecretKeyFromHeader(req);
    this.logger.debug(
      `API Secret Key extracted: ${apiSecretKey ? "Present" : "Missing"}`,
    );

    try {
      if (!apiSecretKey) {
        this.logger.warn("No API secret key found in request headers");
        throw new AppException(
          ErrorCodes.BAD_REQUEST_API_SECRET_KEY_ERROR,
          new ExceptionSource(
            this.constructor.name,
            "ApiKeyAuthenticationMiddleware",
          ),
        );
      }

      this.logger.debug("Validating API secret key");
      // Validate the API Key using ApiKeyAuthentication
      AuthenticateApiKey.validateApiKey(apiSecretKey);
      this.logger.debug("API secret key validation successful");
      // Continue to the next middleware or route handler
      next();
    } catch (error) {
      this.logger.error(`API Key Authentication failed`, error);
      // Handle authentication errors
      if (error instanceof AppException) {
        // Rethrow AppException
        throw error;
      } else {
        // Create and throw a AppException for other errors
        throw AppException.create(
          ErrorCodes.BAD_REQUEST_API_SECRET_KEY_ERROR,
          new ExceptionSource(
            this.constructor.name,
            "ApiKeyAuthenticationMiddleware",
          ),
          error,
        );
      }
    }
  }
  /**
   * Extracts the API secret key from the request header.
   * @private
   * @function
   * @name extractSecretKeyFromHeader
   * @param {Request} request - The incoming request object.
   * @returns {string | undefined} - The extracted API secret key from headers.
   */
  private extractSecretKeyFromHeader(request: Request): string | undefined {
    // Implementation to extract the API secret key from the request header
    const apiSecretKey: unknown =
      request?.headers?.apisecretkey ?? request?.headers?.apiSecretKey ?? "";
    // Return the extracted API secret key
    return apiSecretKey as string;
  }
}
