import {
  EMPTY_ACCESS_TOKEN_ERROR,
  UNAUTHORIZED_ACCESS_TOKEN_ERROR,
  BAD_REQUEST_API_SECRET_KEY_ERROR,
  BAD_REQUEST_ERROR,
  INTERNAL_SERVER_ERROR,
  USER_NOT_FOUND,
  INVALID_CREDENTIALS,
  INVALID_OLD_PASSWORD,
  INVALID_RESET_TOKEN,
  RESET_TOKEN_EXPIRED,
  ACCOUNT_DEACTIVATED,
  PASSWORD_RESET_EMAIL_FAILED,
  SENDGRID_API_KEY_REQUIRED,
  INSUFFICIENT_PERMISSIONS,
  RELATED_DATA_CONSTRAINT,
  MISSING_REQUIRED_DATA,
  DUPLICATE_ENTRY,
  INVALID_DATA_FORMAT,
  DATABASE_CONNECTION_ERROR,
  DATABASE_ERROR,
  ROLE_NOT_FOUND,
  ROLE_ALREADY_EXISTS,
  CANNOT_DELETE_SYSTEM_ROLE,
  PERMISSION_NOT_FOUND,
  PERMISSION_ALREADY_EXISTS,
  TOKEN_EXPIRED,
  USER_DELETED,
  NEW_PASSWORD_SAME_AS_OLD_PASSWORD,
  INVALID_API_KEY,
  JWT_SECRET_NOT_SET,
  ACCESS_TOKEN_EXPIRE_TIME_NOT_SET,
  SUBJECT_NOT_FOUND,
  SUBJECT_ALREADY_DELETED,
  INVALID_ROLE_ASSIGNMENT,
  ROLE_PERMISSION_NOT_FOUND,
  STUDENT_NOT_FOUND,
  STUDENT_ALREADY_EXISTS,
  STUDENT_ID_ALREADY_EXISTS,
  ASSIGNMENT_NOT_FOUND,
  ISSUE_NOT_FOUND,
  ISSUE_ALREADY_ASSIGNED,
  ISSUE_NOT_ASSIGNED,
  CATEGORY_NOT_FOUND,
} from "@message/error.messages";
import { CustomAppError } from "./custom-exception.types";
import { HttpStatusCode } from "./http-status-codes";

/**
 * This class helps to get the error code , status, and message
 */
export const ErrorCodes = {
  INVALID_API_KEY: new CustomAppError(
    "CE-2100",
    HttpStatusCode.UNAUTHORIZED,
    INVALID_API_KEY,
  ),
  JWT_SECRET_NOT_SET: new CustomAppError(
    "CE-2101",
    HttpStatusCode.UNAUTHORIZED,
    JWT_SECRET_NOT_SET,
  ),
  ACCESS_TOKEN_EXPIRE_TIME_NOT_SET: new CustomAppError(
    "CE-2102",
    HttpStatusCode.UNAUTHORIZED,
    ACCESS_TOKEN_EXPIRE_TIME_NOT_SET,
  ),
  EMPTY_ACCESS_TOKEN_ERROR: new CustomAppError(
    "CE-2301",
    HttpStatusCode.UNAUTHORIZED,
    EMPTY_ACCESS_TOKEN_ERROR,
  ),
  UNAUTHORIZED_ACCESS_TOKEN_ERROR: new CustomAppError(
    "CE-2302",
    HttpStatusCode.UNAUTHORIZED,
    UNAUTHORIZED_ACCESS_TOKEN_ERROR,
  ),
  BAD_REQUEST_API_SECRET_KEY_ERROR: new CustomAppError(
    "CE-2303",
    HttpStatusCode.UNAUTHORIZED,
    BAD_REQUEST_API_SECRET_KEY_ERROR,
  ),
  BAD_REQUEST_ERROR: new CustomAppError(
    "CE-2304",
    HttpStatusCode.BAD_REQUEST,
    BAD_REQUEST_ERROR,
  ),
  INTERNAL_SERVER_ERROR: new CustomAppError(
    "CE-2310",
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    INTERNAL_SERVER_ERROR,
  ),
  // User related error codes
  USER_NOT_FOUND: new CustomAppError(
    "CE-2401",
    HttpStatusCode.NOT_FOUND,
    USER_NOT_FOUND,
  ),
  INVALID_CREDENTIALS: new CustomAppError(
    "CE-2402",
    HttpStatusCode.UNAUTHORIZED,
    INVALID_CREDENTIALS,
  ),
  INVALID_OLD_PASSWORD: new CustomAppError(
    "CE-2403",
    HttpStatusCode.BAD_REQUEST,
    INVALID_OLD_PASSWORD,
  ),
  NEW_PASSWORD_SAME_AS_OLD_PASSWORD: new CustomAppError(
    "CE-2403",
    HttpStatusCode.BAD_REQUEST,
    NEW_PASSWORD_SAME_AS_OLD_PASSWORD,
  ),
  INVALID_RESET_TOKEN: new CustomAppError(
    "CE-2404",
    HttpStatusCode.BAD_REQUEST,
    INVALID_RESET_TOKEN,
  ),
  RESET_TOKEN_EXPIRED: new CustomAppError(
    "CE-2405",
    HttpStatusCode.BAD_REQUEST,
    RESET_TOKEN_EXPIRED,
  ),
  ACCOUNT_DEACTIVATED: new CustomAppError(
    "CE-2406",
    HttpStatusCode.FORBIDDEN,
    ACCOUNT_DEACTIVATED,
  ),
  USER_DELETED: new CustomAppError(
    "CE-2407",
    HttpStatusCode.BAD_REQUEST,
    USER_DELETED,
  ),
  PASSWORD_RESET_EMAIL_FAILED: new CustomAppError(
    "CE-2407",
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    PASSWORD_RESET_EMAIL_FAILED,
  ),
  INSUFFICIENT_PERMISSIONS: new CustomAppError(
    "CE-2408",
    HttpStatusCode.FORBIDDEN,
    INSUFFICIENT_PERMISSIONS,
  ),
  // Email service related error codes
  SENDGRID_API_KEY_REQUIRED: new CustomAppError(
    "CE-2501",
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    SENDGRID_API_KEY_REQUIRED,
  ),
  // Database related error codes
  RELATED_DATA_CONSTRAINT: new CustomAppError(
    "CE-2701",
    HttpStatusCode.BAD_REQUEST,
    RELATED_DATA_CONSTRAINT,
  ),
  DUPLICATE_ENTRY: new CustomAppError(
    "CE-2702",
    HttpStatusCode.BAD_REQUEST,
    DUPLICATE_ENTRY,
  ),
  MISSING_REQUIRED_DATA: new CustomAppError(
    "CE-2703",
    HttpStatusCode.BAD_REQUEST,
    MISSING_REQUIRED_DATA,
  ),
  INVALID_DATA_FORMAT: new CustomAppError(
    "CE-2704",
    HttpStatusCode.BAD_REQUEST,
    INVALID_DATA_FORMAT,
  ),
  DATABASE_CONNECTION_ERROR: new CustomAppError(
    "CE-2705",
    HttpStatusCode.SERVICE_UNAVAILABLE,
    DATABASE_CONNECTION_ERROR,
  ),
  DATABASE_ERROR: new CustomAppError(
    "CE-2706",
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    DATABASE_ERROR,
  ),
  // Permission related error codes
  ROLE_NOT_FOUND: new CustomAppError(
    "CE-2801",
    HttpStatusCode.NOT_FOUND,
    ROLE_NOT_FOUND,
  ),
  ROLE_ALREADY_EXISTS: new CustomAppError(
    "CE-2802",
    HttpStatusCode.BAD_REQUEST,
    ROLE_ALREADY_EXISTS,
  ),
  CANNOT_DELETE_SYSTEM_ROLE: new CustomAppError(
    "CE-2803",
    HttpStatusCode.BAD_REQUEST,
    CANNOT_DELETE_SYSTEM_ROLE,
  ),
  PERMISSION_NOT_FOUND: new CustomAppError(
    "CE-2804",
    HttpStatusCode.NOT_FOUND,
    PERMISSION_NOT_FOUND,
  ),
  PERMISSION_ALREADY_EXISTS: new CustomAppError(
    "CE-2805",
    HttpStatusCode.BAD_REQUEST,
    PERMISSION_ALREADY_EXISTS,
  ),
  TOKEN_EXPIRED: new CustomAppError(
    "CE-2328",
    HttpStatusCode.UNAUTHORIZED,
    TOKEN_EXPIRED,
  ),
  SUBJECT_NOT_FOUND: new CustomAppError(
    "CE-2329",
    HttpStatusCode.NOT_FOUND,
    SUBJECT_NOT_FOUND,
  ),
  SUBJECT_ALREADY_DELETED: new CustomAppError(
    "CE-2330",
    HttpStatusCode.BAD_REQUEST,
    SUBJECT_ALREADY_DELETED,
  ),
  INVALID_ROLE_ASSIGNMENT: new CustomAppError(
    "CE-2331",
    HttpStatusCode.BAD_REQUEST,
    INVALID_ROLE_ASSIGNMENT,
  ),
  ROLE_PERMISSION_NOT_FOUND: new CustomAppError(
    "CE-2332",
    HttpStatusCode.NOT_FOUND,
    ROLE_PERMISSION_NOT_FOUND,
  ),
  STUDENT_NOT_FOUND: new CustomAppError(
    "CE-2333",
    HttpStatusCode.NOT_FOUND,
    STUDENT_NOT_FOUND,
  ),
  STUDENT_ALREADY_EXISTS: new CustomAppError(
    "CE-2334",
    HttpStatusCode.BAD_REQUEST,
    STUDENT_ALREADY_EXISTS,
  ),
  STUDENT_ID_ALREADY_EXISTS: new CustomAppError(
    "CE-2335",
    HttpStatusCode.BAD_REQUEST,
    STUDENT_ID_ALREADY_EXISTS,
  ),
  ASSIGNMENT_NOT_FOUND: new CustomAppError(
    "CE-2336",
    HttpStatusCode.NOT_FOUND,
    ASSIGNMENT_NOT_FOUND,
  ),
  // Issue related error codes
  ISSUE_NOT_FOUND: new CustomAppError(
    "CE-2337",
    HttpStatusCode.NOT_FOUND,
    ISSUE_NOT_FOUND,
  ),
  ISSUE_ALREADY_ASSIGNED: new CustomAppError(
    "CE-2338",
    HttpStatusCode.BAD_REQUEST,
    ISSUE_ALREADY_ASSIGNED,
  ),
  ISSUE_NOT_ASSIGNED: new CustomAppError(
    "CE-2339",
    HttpStatusCode.BAD_REQUEST,
    ISSUE_NOT_ASSIGNED,
  ),
  // Category related error codes
  CATEGORY_NOT_FOUND: new CustomAppError(
    "CE-2340",
    HttpStatusCode.NOT_FOUND,
    CATEGORY_NOT_FOUND,
  ),
};
