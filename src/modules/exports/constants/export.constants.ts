/**
 * Constants for the Exports Module
 */

/**
 * CSV Headers for Sessions Export
 */
export const SESSION_CSV_HEADERS = [
  "Invoice",
  "Client",
  "Tutor",
  "Subjects",
  "Students",
  "Date",
  "Duration",
  "Hours",
  "Client hourly rate",
  "Tutor hourly rate",
  "Client payment",
  "Tutor payment",
  "Notes",
  "Parent 1 First name",
  "Parent 1 Last name",
  "Parent 1 Email",
  "Parent 1 Billing email",
  "Parent 1 Street",
  "Parent 1 City",
  "Parent 1 State",
  "Parent 1 Zip",
  "Parent 1 Mobile phone",
  "Parent 1 Home phone",
  "Parent 1 Work phone",
  "Parent 2 First name",
  "Parent 2 Last name",
  "Parent 2 Email",
  "Parent 2 Billing email",
  "Parent 2 Street",
  "Parent 2 City",
  "Parent 2 State",
  "Parent 2 Zip",
  "Parent 2 Mobile phone",
  "Parent 2 Home phone",
  "Parent 2 Work phone",
] as const;

/**
 * CSV Headers for Students Export
 */
export const STUDENT_CSV_HEADERS = [
  "Student First name",
  "Student Last name",
  "Student Email",
  "Student Gender",
  "Student Street",
  "Student City",
  "Student State",
  "Student Zip",
  "Student Mobile phone",
  "Student Home phone",
  "Student School",
  "Student Grade",
  "Student Graduation Year",
  "Student Notes",
  "Parent 1 First name",
  "Parent 1 Last name",
  "Parent 1 Email",
  "Parent 1 Street",
  "Parent 1 City",
  "Parent 1 State",
  "Parent 1 Zip",
  "Parent 1 Mobile phone",
  "Parent 1 Home phone",
  "Parent 1 Work phone",
  "Parent 2 First name",
  "Parent 2 Last name",
  "Parent 2 Email",
  "Parent 2 Street",
  "Parent 2 City",
  "Parent 2 State",
  "Parent 2 Zip",
  "Parent 2 Mobile phone",
  "Parent 2 Home phone",
  "Parent 2 Work phone",
] as const;

/**
 * Filename prefix for sessions export
 */
export const SESSION_EXPORT_FILENAME_PREFIX = "sessions-export";

/**
 * Filename prefix for students export
 */
export const STUDENT_EXPORT_FILENAME_PREFIX = "client-export";

/**
 * CSV file extension
 */
export const CSV_FILE_EXTENSION = ".csv";

/**
 * CSV MIME type
 */
export const CSV_MIME_TYPE = "text/csv";
