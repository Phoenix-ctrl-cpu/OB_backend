export const EMPTY_ACCESS_TOKEN_ERROR =
  "Bearer token authorization is required for access";
export const INCORRECT_LOGIN_DETAILS = "Incorrect login details";
export const UNAUTHORIZED_ACCESS_TOKEN_ERROR = "Invalid access token";
export const BAD_REQUEST_API_SECRET_KEY_ERROR = "Invalid api secret key";
export const BAD_REQUEST_ERROR = "Bad request";
export const INTERNAL_SERVER_ERROR = "An internal server error has occurred";
export const INVALID_API_KEY = "Invalid API key";
export const JWT_SECRET_NOT_SET = "JWT_SECRET is not set";
export const ACCESS_TOKEN_EXPIRE_TIME_NOT_SET =
  "ACCESS_TOKEN_EXPIRE_TIME is not set";

// User related messages
export const USER_NOT_FOUND = "User not found";
export const TUTOR_NOT_FOUND = "Tutor not found";
export const EMAIL_NOT_FOUND = "Email not found";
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
  "Reset token has expired. Please request a new password reset";
export const ACCOUNT_DEACTIVATED =
  "Account is not active. Please contact support";
export const USER_DELETED = "User has been deleted. Please contact support";
export const PASSWORD_RESET_EMAIL_FAILED =
  "Failed to send password reset email. Please try again";
export const SENDGRID_API_KEY_REQUIRED = "SendGrid API key is required";
export const INSUFFICIENT_PERMISSIONS =
  "Insufficient permissions to perform this action";

// Email related messages
export const WELCOME_EMAIL_SENT = "Welcome email sent successfully";
export const WELCOME_EMAIL_FAILED = "Failed to send welcome email";
export const PASSWORD_RESET_EMAIL_SUBJECT =
  "Password Reset Request - Cardinal Education";
export const WELCOME_EMAIL_SUBJECT = "Welcome to Cardinal Education!";
export const PASSWORD_CHANGE_NOTIFICATION_SUBJECT =
  "Password Changed - Cardinal Education";
export const ADMIN_PASSWORD_CHANGE_NOTIFICATION_SUBJECT =
  "Admin Notification: User Password Changed - Cardinal Education";
export const TUTOR_WELCOME_EMAIL_SUBJECT =
  "Welcome to Cardinal Education - Your Tutor Account";
export const ADMIN_TUTOR_JOINING_NOTIFICATION_SUBJECT =
  "New Tutor Joined - Cardinal Education";
export const ASSIGNMENT_NOTIFICATION_EMAIL_SUBJECT =
  "New Assignment Assigned - Cardinal Education";
export const SESSION_DELETION_NOTIFICATION_EMAIL_SUBJECT =
  "Session Deletion Notification - Cardinal Education";
export const LATE_SESSION_COACH_NOTIFICATION_EMAIL_SUBJECT =
  "Session Logging Reminder - Cardinal Education";
export const LATE_SESSION_ADMIN_NOTIFICATION_EMAIL_SUBJECT =
  "Late Session Logging Alert - Cardinal Education";
export const SESSION_EDIT_NOTIFICATION_EMAIL_SUBJECT =
  "Session Edit Notification - Cardinal Education";

// Having Trouble Form related messages
export const HAVING_TROUBLE_FORM_SUBJECT_PREFIX =
  "New Query Received For Cardinal Education";
export const HAVING_TROUBLE_FORM_EMAIL_TEMPLATE = `New "Having Trouble" form submission received:

Name: {name}
Email: {email}

Message:
{message}

---
This email was automatically generated from the Cardinal Education "Having Trouble" form.
Submitted on: {timestamp}`;
export const HAVING_TROUBLE_FORM_SOURCE = "having-trouble-form";

// User Details related messages
export const USER_DETAILS_NOT_FOUND = "User details not found";
export const USER_DETAILS_ALREADY_EXISTS =
  "User details already exist for this user";
export const USER_DETAILS_CREATED_SUCCESSFULLY =
  "User details created successfully";
export const USER_DETAILS_UPDATED_SUCCESSFULLY =
  "User details updated successfully";
export const USER_DETAILS_DELETED_SUCCESSFULLY =
  "User details deleted successfully";
export const INVALID_DATE_OF_BIRTH = "Date of birth cannot be in the future";
export const INVALID_HOURLY_RATE = "Hourly rate cannot be negative";
export const INVALID_HOURLY_RATE_RANGE = "Invalid hourly rate range";

// Issue related messages
export const ISSUE_NOT_FOUND = "Issue not found";
export const ISSUE_CREATED_SUCCESSFULLY = "Issue created successfully";
export const ISSUE_UPDATED_SUCCESSFULLY = "Issue updated successfully";
export const ISSUE_DELETED_SUCCESSFULLY = "Issue deleted successfully";
export const ISSUE_ALREADY_ASSIGNED =
  "Issue is already assigned to this student";
export const ISSUE_NOT_ASSIGNED = "Issue is not assigned to this student";
export const ISSUE_ASSIGNED_SUCCESSFULLY =
  "Issue assigned to student successfully";
export const ISSUE_REMOVED_SUCCESSFULLY =
  "Issue removed from student successfully";
export const ISSUE_ASSIGNED_TO_STUDENTS =
  "Cannot delete issue because it is assigned to one or more students";

// Category related messages
export const CATEGORY_NOT_FOUND = "Category not found";
export const CATEGORY_CREATED_SUCCESSFULLY = "Category created successfully";
export const CATEGORY_ALREADY_EXISTS = "Category with this name already exists";
export const RELATED_DATA_CONSTRAINT =
  "The operation cannot be completed due to related data constraints";
export const SUBJECT_ALREADY_IN_USE =
  "Cannot delete subject, it is used by an assignment/student/tutor";
export const DUPLICATE_ENTRY = "A record with this information already exists";
export const DUPLICATE_ENTRY_EMAIL = "Email already exists";
export const MISSING_REQUIRED_DATA = "Required information is missing";
export const INVALID_DATA_FORMAT =
  "The provided data does not meet the required criteria";
export const DATABASE_CONNECTION_ERROR =
  "A database connection error occurred. Please try again later";
export const DATABASE_ERROR =
  "A database error occurred. Please try again later";

// Permission related messages
export const ROLE_NOT_FOUND = "Role not found";
export const ROLE_ALREADY_EXISTS = "Role with this name already exists";
export const ROLE_CREATED_SUCCESSFULLY = "Role created successfully";
export const ROLE_UPDATED_SUCCESSFULLY = "Role updated successfully";
export const ROLE_DELETED_SUCCESSFULLY = "Role deleted successfully";
export const ROLE_ASSIGNED_SUCCESSFULLY = "Role assigned to user successfully";
export const ROLE_REMOVED_SUCCESSFULLY = "Role removed from user successfully";
export const CANNOT_DELETE_SYSTEM_ROLE = "Cannot delete system role";

export const PERMISSION_NOT_FOUND = "Permission not found";
export const PERMISSION_ALREADY_EXISTS =
  "Permission with this resource and action already exists";
export const PERMISSION_CREATED_SUCCESSFULLY =
  "Permission created successfully";
export const PERMISSION_UPDATED_SUCCESSFULLY =
  "Permission updated successfully";
export const PERMISSION_DELETED_SUCCESSFULLY =
  "Permission deleted successfully";
export const PERMISSION_ASSIGNED_SUCCESSFULLY =
  "Permission assigned to role successfully";
export const PERMISSION_REMOVED_SUCCESSFULLY =
  "Permission removed from role successfully";

// Student-Subject Assignment related messages
export const STUDENT_SUBJECT_ASSIGNED_SUCCESSFULLY =
  "Subject assigned to student successfully";
export const STUDENT_SUBJECT_REMOVED_SUCCESSFULLY =
  "Subject removed from student successfully";
export const STUDENTS_BY_SUBJECT_RETRIEVED_SUCCESSFULLY =
  "Students retrieved successfully";
export const SUBJECTS_BY_STUDENT_RETRIEVED_SUCCESSFULLY =
  "Subjects retrieved successfully";
export const ALL_STUDENT_SUBJECT_ASSIGNMENTS_RETRIEVED_SUCCESSFULLY =
  "All student-subject assignments retrieved successfully";

export const USER_ROLE_NOT_FOUND = "User role assignment not found";
export const INVALID_PERMISSION_FORMAT =
  "Invalid permission format. Expected format: resource:action";
export const INVALID_ROLE_ASSIGNMENT = "Invalid role assignment";
export const TOKEN_EXPIRED = "Token expired";

// Subject related messages
export const SUBJECT_NOT_FOUND = "Subject not found";
export const SUBJECT_ALREADY_DELETED = "Subject already deleted";
export const SUBJECT_ALREADY_EXISTS = "Subject name already exists";
export const ROLE_PERMISSION_NOT_FOUND = "Role permission assignment not found";

// Student related messages
export const STUDENT_NOT_FOUND = "Student not found";
export const STUDENT_ALREADY_EXISTS = "Student already exists for this user";
export const STUDENT_ID_ALREADY_EXISTS = "Student email already exists";
export const STUDENT_CREATED_SUCCESSFULLY = "Student created successfully";
export const STUDENT_UPDATED_SUCCESSFULLY = "Student updated successfully";
export const STUDENT_DELETED_SUCCESSFULLY = "Student deleted successfully";

// Tutor-Subject Assignment related messages
export const TUTOR_SUBJECT_ASSIGNED_SUCCESSFULLY =
  "Subject assigned to tutor successfully";
export const TUTOR_SUBJECT_REMOVED_SUCCESSFULLY =
  "Subject removed from tutor successfully";
export const TUTORS_BY_SUBJECT_RETRIEVED_SUCCESSFULLY =
  "Tutors retrieved successfully";
export const SUBJECTS_BY_TUTOR_RETRIEVED_SUCCESSFULLY =
  "Subjects retrieved successfully";
export const ALL_TUTOR_SUBJECT_ASSIGNMENTS_RETRIEVED_SUCCESSFULLY =
  "All tutor-subject assignments retrieved successfully";

// assignment related messages
export const ASSIGNMENT_NOT_FOUND = "Assignment not found";
export const SESSION_NOT_FOUND = "Session not found";
export const ASSIGNMENT_CREATED_SUCCESSFULLY =
  "Assignment created successfully";
export const ASSIGNMENT_UPDATED_SUCCESSFULLY =
  "Assignment updated successfully";
export const ASSIGNMENT_DELETED_SUCCESSFULLY =
  "Assignment deleted successfully";
export const ASSIGNMENT_STUDENT_ASSIGNED_SUCCESSFULLY =
  "Student assigned to assignment successfully";
export const ASSIGNMENT_STUDENT_REMOVED_SUCCESSFULLY =
  "Student removed from assignment successfully";
export const ASSIGNMENT_SUBJECT_ASSIGNED_SUCCESSFULLY =
  "Subject assigned to assignment successfully";
export const ASSIGNMENT_SUBJECT_REMOVED_SUCCESSFULLY =
  "Subject removed from assignment successfully";
export const ASSIGNMENT_STUDENT_ALREADY_EXISTS =
  "Student already assigned to assignment";
export const ASSIGNMENT_SUBJECT_ALREADY_EXISTS =
  "Subject already assigned to assignment";
export const ASSIGNMENT_ALREADY_ACTIVE = "Assignment is already active";
export const ASSIGNMENT_ALREADY_INACTIVE = "Assignment is already inactive";
export const ASSIGNMENT_UPDATE_FAILED = "Failed to update assignment";

// Parent related messages
export const PARENT_NOT_FOUND = "Parent not found";
export const NOT_NEW_ASSIGNED_PARENT =
  "Provided parent IDs are already assigned or invalid";
export const PARENT_ALREADY_EXISTS = "Parent already exists for this user";
export const PARENT_ID_ALREADY_EXISTS = "Parent Email already exists";
export const PARENT_CREATED_SUCCESSFULLY = "Parent created successfully";
export const PARENT_UPDATED_SUCCESSFULLY = "Parent updated successfully";
export const PARENT_DELETED_SUCCESSFULLY = "Parent deleted successfully";
export const SUPPORT_EMAIL_NOT_FOUND =
  "SUPPORT_MAIL environment variable is not set";

// Student-Parent relationship error messages
export const STUDENT_PARENT_RELATIONSHIP_ALREADY_EXISTS =
  "Student-Parent relationship already exists";
export const STUDENT_PARENT_RELATIONSHIP_NOT_FOUND =
  "Student-Parent relationship not found";

// User type related messages
export const INVALID_USER_TYPE = "Invalid user type for this operation";

// Student-Parent relationship messages
export const STUDENT_PARENT_ASSIGNED_SUCCESSFULLY =
  "Parent successfully assigned to student";
export const STUDENT_PARENT_REMOVED_SUCCESSFULLY =
  "Parent successfully removed from student";
export const PARENTS_BY_STUDENT_RETRIEVED_SUCCESSFULLY =
  "Parents successfully retrieved for the student";
export const STUDENTS_BY_PARENT_RETRIEVED_SUCCESSFULLY =
  "Students successfully retrieved for the parent";
export const ALL_STUDENT_PARENT_RELATIONSHIPS_RETRIEVED_SUCCESSFULLY =
  "All student-parent relationships successfully retrieved";
export const STUDENTS_WITH_PARENTS_RETRIEVED_SUCCESSFULLY =
  "Students with their parents successfully retrieved";
