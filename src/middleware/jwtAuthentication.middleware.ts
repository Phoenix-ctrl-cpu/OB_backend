import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { JwtAuthUtil } from "../common/auth/jwt-auth.util";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { CustomLogger } from "@logger/custom-logger";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { UserGuardDto } from "src/modules/users/dto/user.dto";
import { JwtUser } from "src/common/types/jwt-user.type";

@Injectable()
/**
 * JwtAuthenticationMiddleware class responsible for handling JWT authentication in NestJS.
 * @class
 */
export class JwtAuthenticationMiddleware implements NestMiddleware {
  private readonly logger = CustomLogger.create(
    JwtAuthenticationMiddleware.name,
  );

  /**
   * Middleware function to handle JWT authentication.
   * @function
   * @name use
   * @param {Request} req - The incoming request object.
   * @param {Response} res - The response object.
   * @param {NextFunction} next - The next function to call in the middleware chain.
   * @throws {AppException} Throws a AppException if there's an authentication error.
   */
  use(req: Request, res: Response, next: NextFunction) {
    this.logger.debug(
      `JWT Authentication middleware processing request to: ${req.method} ${req.path}`,
    );

    // Extract the token from the request header
    const token = this.extractTokenFromHeader(req);
    this.logger.debug(`Token extracted: ${token ? "Present" : "Missing"}`);

    try {
      if (!token) {
        this.logger.warn("No JWT token found in request headers");
        throw new AppException(
          ErrorCodes.EMPTY_ACCESS_TOKEN_ERROR,
          new CustomExceptionSource(
            this.constructor.name,
            "JwtAuthenticationMiddleware",
          ),
        );
      }

      this.logger.debug("Verifying JWT token");
      // Verify the JWT token using JwtAuthUtil
      JwtAuthUtil.verifyToken(token);

      this.logger.debug("Decoding JWT token");
      const tokenRes: JwtUser = JwtAuthUtil.decodeToken(token);
      this.logger.debug(
        `Token decoded for user: ${tokenRes.email} (ID: ${tokenRes.sub})`,
      );

      if (this.isTokenExpired(tokenRes["exp"], tokenRes as UserGuardDto)) {
        this.logger.warn(`Token expired for user: ${tokenRes.email}`);
        throw new AppException(
          ErrorCodes.TOKEN_EXPIRED,
          new CustomExceptionSource(this.constructor.name, "canActivate"),
        );
      }

      this.logger.debug(
        `Token valid for user: ${tokenRes.email}, attaching to request`,
      );
      // Attach decoded user info to request
      req["user"] = tokenRes;
      // Continue to the next middleware or route handler
      next();
    } catch (error) {
      this.logger.error(`JWT Authentication failed`, error);
      // Handle authentication errors
      if (error instanceof AppException) {
        // Rethrow AppException
        throw error;
      } else {
        // Create and throw a AppException for other errors
        throw AppException.create(
          ErrorCodes.UNAUTHORIZED_ACCESS_TOKEN_ERROR,
          new CustomExceptionSource(
            this.constructor.name,
            "JwtAuthenticationMiddleware",
          ),
          error,
        );
      }
    }
  }
  /**
   * Extracts the JWT token from the request header.
   * @private
   * @function
   * @name extractTokenFromHeader
   * @param {Request} request - The incoming request object.
   * @returns {string} - The extracted JWT token.
   */
  private extractTokenFromHeader(request: Request): string | undefined {
    // Implementation to extract the token from the request header
    const [type, token] = request.headers.authorization?.split(" ") ?? [];
    // Return the extracted token (case-insensitive)
    return type === "Bearer" ? token : undefined;
  }

  private isTokenExpired(
    tokenExpirationSeconds: number,
    decodedJWT?: UserGuardDto,
  ) {
    this.logger.enter("isTokenExpired");
    this.logger.debug(`Token expiration seconds:: ${tokenExpirationSeconds}`);

    // Extract email from JWT payload for logging
    const userEmail = decodedJWT?.email;

    // JWT exp field is in seconds (Unix timestamp)
    const expirationSeconds = tokenExpirationSeconds;

    // Get current time in seconds (Unix timestamp)
    const currentSeconds = Math.floor(Date.now() / 1000);

    // Calculate time difference for debugging
    const timeDifferenceSeconds = expirationSeconds - currentSeconds;
    const timeDifferenceHours = timeDifferenceSeconds / (60 * 60);
    const timeDifferenceMinutes = (timeDifferenceSeconds % (60 * 60)) / 60;

    this.logger.debug(
      `[${userEmail}] Token expiration time remaining: ${timeDifferenceSeconds}s (${Math.floor(timeDifferenceHours)}h ${Math.floor(timeDifferenceMinutes)}m)`,
    );

    // Compare both values in seconds (Unix timestamps)
    const isTokenExpired = currentSeconds >= expirationSeconds;
    this.logger.debug(`[${userEmail}] Token is expired: ${isTokenExpired}`);

    return isTokenExpired;
  }
}
