import { ErrorCodes } from "@exception/error-codes";
import * as jwt from "jsonwebtoken";
import { JwtUser, JwtUserPayload } from "@common/types/jwt-user.type";

export class JwtAuthUtil {
  private static readonly JWT_SECRET = process.env.JWT_SECRET;
  private static readonly ACCESS_TOKEN_EXPIRE_TIME =
    process.env.ACCESS_TOKEN_EXPIRE_TIME;

  /**
   * Generate a JWT token
   * @param payload - The payload to encode in the token
   * @param expiresIn - Token expiration time (default: 24h)
   * @returns JWT token string
   */
  static generateToken(payload: JwtUserPayload): string {
    if (!this.JWT_SECRET) {
      throw new Error(ErrorCodes.JWT_SECRET_NOT_SET.errorMessage);
    }
    if (!this.ACCESS_TOKEN_EXPIRE_TIME) {
      throw new Error(ErrorCodes.ACCESS_TOKEN_EXPIRE_TIME_NOT_SET.errorMessage);
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.ACCESS_TOKEN_EXPIRE_TIME,
    }) as string;
  }

  /**
   * Verify and decode a JWT token
   * @param token - The JWT token to verify
   * @returns Decoded token payload
   */
  static verifyToken(token: string): JwtUser {
    if (!this.JWT_SECRET) {
      throw new Error(ErrorCodes.JWT_SECRET_NOT_SET.errorMessage);
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return jwt.verify(token, this.JWT_SECRET) as JwtUser;
  }

  /**
   * Decode a JWT token without verification (for debugging)
   * @param token - The JWT token to decode
   * @returns Decoded token payload
   */
  static decodeToken(token: string): JwtUser {
    if (!this.JWT_SECRET) {
      throw new Error(ErrorCodes.JWT_SECRET_NOT_SET.errorMessage);
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return jwt.decode(token) as JwtUser;
  }
}
