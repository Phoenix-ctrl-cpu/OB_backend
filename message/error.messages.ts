export const EMPTY_ACCESS_TOKEN_ERROR =
  "Bearer token authorization is required for access";
export const UNAUTHORIZED_ACCESS_TOKEN_ERROR = "Invalid access token";
export const BAD_REQUEST_API_SECRET_KEY_ERROR = "Invalid api secret key";
export const BAD_REQUEST_ERROR = "Bad request.";
export const INTERNAL_SERVER_ERROR = "Internal server error has occurred";
export const INVALID_API_KEY = "Invalid API key";
export const JWT_SECRET_NOT_SET = "JWT_SECRET is not set";
export const ACCESS_TOKEN_EXPIRE_TIME_NOT_SET =
  "ACCESS_TOKEN_EXPIRE_TIME is not set";

// User related messages
export const USER_NOT_FOUND = "User not found";
export const USER_CREATED_SUCCESSFULLY = "User created successfully";
export const USER_UPDATED_SUCCESSFULLY = "User updated successfully";
export const USER_DELETED_SUCCESSFULLY = "User deleted successfully";
export const USER_ACTIVATED_SUCCESSFULLY =
  "User has been activated successfully";
export const USER_DEACTIVATED_SUCCESSFULLY =
  "User has been deactivated successfully";
export const INVALID_CREDENTIALS = "Invalid credentials";
export const INVALID_OLD_PASSWORD = "Invalid old password";
export const NEW_PASSWORD_SAME_AS_OLD_PASSWORD =
  "New password cannot be the same as old password";
export const PASSWORD_RESET_SUCCESSFULLY =
  "Password has been reset successfully";
export const PASSWORD_UPDATED_SUCCESSFULLY =
  "Password has been updated successfully";
export const PASSWORD_RESET_EMAIL_SENT =
  "If an account with that email exists, a password reset link has been sent.";
export const INVALID_RESET_TOKEN = "Invalid or expired reset token";
export const RESET_TOKEN_EXPIRED =
  "Reset token has expired. Please request a new password reset.";
export const ACCOUNT_DEACTIVATED =
  "Account is not active. Please contact support.";
export const USER_DELETED = "User has been deleted. Please contact support.";
export const PASSWORD_RESET_EMAIL_FAILED =
  "Failed to send password reset email. Please try again.";
export const SENDGRID_API_KEY_REQUIRED = "SendGrid API key is required";
export const INSUFFICIENT_PERMISSIONS =
  "Insufficient permissions to perform this action";

// Email related messages
export const WELCOME_EMAIL_SENT = "Welcome email sent successfully";
export const WELCOME_EMAIL_FAILED = "Failed to send welcome email";
export const PASSWORD_RESET_EMAIL_SUBJECT =
  "Password Reset Request - Cardinal Education";
export const WELCOME_EMAIL_SUBJECT = "Welcome to Cardinal Education!";

// User Details related messages
export const USER_DETAILS_NOT_FOUND = "User details not found";
export const USER_DETAILS_ALREADY_EXISTS =
  "User details already exist for this user";
export const INVALID_DATE_OF_BIRTH = "Date of birth cannot be in the future";
export const INVALID_HOURLY_RATE = "Hourly rate cannot be negative";

// Issue related messages
export const RELATED_DATA_CONSTRAINT =
  "The operation cannot be completed due to related data constraints";
export const DUPLICATE_ENTRY = "A record with this information already exists";
export const MISSING_REQUIRED_DATA = "Required information is missing";
export const INVALID_DATA_FORMAT =
  "The provided data does not meet the required criteria";
export const DATABASE_CONNECTION_ERROR =
  "Database connection error. Please try again later";
export const DATABASE_ERROR = "Database error. Please try again later";

// Permission related messages
export const ROLE_NOT_FOUND = "Role not found";
export const ROLE_ALREADY_EXISTS = "Role with this name already exists";
export const CANNOT_DELETE_SYSTEM_ROLE = "Cannot delete system role";

export const PERMISSION_NOT_FOUND = "Permission not found";
export const PERMISSION_ALREADY_EXISTS =
  "Permission with this resource and action already exists";

export const TOKEN_EXPIRED = "Token expired";
