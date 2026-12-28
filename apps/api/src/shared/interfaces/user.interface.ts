/**
 * Interface for payload of JWT token
 */
export interface JwtPayload {
  sub: number; // User id
  email: string;
  iat?: number; // Issued at
  exp?: number; // Expiration time
}

/**
 * Interface to represent current user on requests
 * Uses with the decorator @CurrentUser
 */
export interface CurrentUserInfo {
  id: number;
  email: string;
  username: string;
  level: number;
}
