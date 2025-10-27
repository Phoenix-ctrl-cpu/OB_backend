/**
 * Type definition for JWT user payload
 */
export interface JwtUser extends JwtUserPayload {
  iat?: number; // Issued at
  exp?: number; // Expiration time
}

export interface JwtUserPayload {
  sub: string;
  email: string;
  type: string;
}
