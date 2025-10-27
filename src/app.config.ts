import { AppException } from "./common/exception/app.exception";
import {
  CustomExceptionSource,
  CustomAppError,
} from "./common/exception/custom-exception.types";
import { CustomLogger } from "./common/logger/custom-logger";
import { HttpStatusCode } from "./common/exception/http-status-codes";
import { JwtAuthUtil } from "./common/auth/jwt-auth.util";
import { ErrorCodes } from "@exception/error-codes";
import { JwtUser, JwtUserPayload } from "./common/types/jwt-user.type";
import { NextFunction } from "express";

/**
 * Simple configuration class to replace Config.AppConfig
 */
export class AppConfig {
  static get(key: string): string | undefined {
    // Simple environment variable access
    return process.env[key];
  }
}

/**
 * The `ExceptionSource` class is a subclass of the `CustomExceptionSource` class in TypeScript.
 */
export class ExceptionSource extends CustomExceptionSource {}

/**
 * The `AppError` class is a subclass of the `CustomAppError` class in TypeScript.
 */
export class AppError extends CustomAppError {}

/**
 * Simple request validation class
 */
export class AppReq {
  // Simple request validation can be implemented here if needed
}

/**
 * The `Logger` class extends the `CustomLogger` class.
 */
export class Logger extends CustomLogger {}

/**
 * The `JWTToken` class extends the `JwtAuthUtil` class.
 */
export class JWTToken {
  static generateToken(payload: JwtUserPayload): string {
    return JwtAuthUtil.generateToken(payload);
  }

  static verifyToken(token: string): JwtUser {
    return JwtAuthUtil.verifyToken(token);
  }

  static decodeToken(token: string): JwtUser {
    return JwtAuthUtil.decodeToken(token);
  }
}

/**
 * Simple API key authentication class
 */
export class AuthenticateApiKey {
  static validateApiKey(apiKey: string): void {
    // Simple API key validation - can be enhanced as needed
    if (!apiKey || apiKey.trim() === "") {
      throw new Error(ErrorCodes.INVALID_API_KEY.errorMessage);
    }
    // Add more validation logic here if needed
    if (apiKey !== AppConfig.get("API_SECRET_KEY")) {
      throw new Error(ErrorCodes.INVALID_API_KEY.errorMessage);
    }
  }
}

/**
 * The `HttpStatus` constant provides access to standard HTTP status codes.
 * throughout the application in a structured manner.
 *
 * @constant {HttpStatusCode}
 */
export const HttpCodes = HttpStatusCode;

/**
 * The `MessageFormatter` class provides methods to retrieve localized success and error messages using the `I18n.SimpleMessages` instance.
 */
export class MessageFormatter {
  /**
   * Static logger variable that holds the logger object.
   * @private
   * @readonly
   */
  private static readonly logger = CustomLogger.create(MessageFormatter.name);

  /**
   * Simple message formatter to replace I18n functionality
   * @private
   * @readonly
   */
  private static readonly message = {
    get_locale_message: async (key: string): Promise<string> => {
      // Simple message lookup - can be enhanced with actual i18n
      return key;
    },
    get_locale_error_message: async (key: string): Promise<string> => {
      // Simple error message lookup - can be enhanced with actual i18n
      return key;
    },
  };

  /**
   * Private constructor to prevent instantiation of the `MessageFormatter` class.
   * @private
   */
  private constructor() {}

  /**
   * Retrieves a localized success message based on a given key, locale, and optional configuration.
   * @param {string} key - The unique identifier for the message to retrieve.
   * @param {string} [locale] - The optional locale for the message. If not provided, the default locale is used.
   * @param {T} [options] - Optional configuration for retrieving the message, such as placeholders or formatting options.
   * @returns {Promise<string>} A promise resolving to the localized message string.
   */
  static async successMessage(key: string): Promise<string> {
    this.logger.enter("successMessage");
    let message: string;
    try {
      message = await this.message.get_locale_message(key);
    } catch (error: unknown) {
      // Handle the error and log it
      this.handleException(error as AppError, "successMessage");
      throw error;
    } finally {
      this.logger.exit("successMessage");
    }
    return message;
  }

  /**
   * Retrieves a localized error message based on a given key, locale, and optional configuration.
   * @param {string} key - The unique identifier for the error message to retrieve.
   * @param {string} [locale] - The optional locale for the error message. If not provided, the default locale is used.
   * @param {T} [options] - Optional configuration for retrieving the error message, such as placeholders or formatting options.
   * @returns {Promise<string>} A promise resolving to the localized error message string.
   */
  static async errorMessage(key: string): Promise<string> {
    this.logger.enter("errorMessage");
    let errorMessage: string;
    try {
      errorMessage = await this.message.get_locale_error_message(key);
    } catch (error: unknown) {
      // Handle the error and log it
      this.handleException(error as AppError, "errorMessage");
      throw error;
    } finally {
      this.logger.exit("errorMessage");
    }
    return errorMessage;
  }

  /**
   * Centralized method to handle exceptions and log error details.
   * @param {unknown} error - The error object caught in the `try-catch` block.
   * @param {string} methodName - The name of the method where the exception occurred.
   */
  private static handleException(error: AppError, methodName: string): void {
    const expError = new AppException(
      error,
      new ExceptionSource(MessageFormatter.name, methodName),
      error,
    );
    this.logger.error(expError);
  }
}

/**
 * The `Cors` constant provides access to standard core function
 *
 * @constant {Cors}
 */
export const Cors = () => {
  // Simple CORS configuration - can be enhanced as needed
  return (req: Request, res: Response, next: NextFunction) => {
    next();
  };
};
