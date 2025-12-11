// Export Sessions Endpoint
export const EXPORT_SESSIONS_API_OPERATION = {
  summary: "Export assignment sessions as CSV",
  description:
    "Exports assignment sessions data to CSV format with optional filters for date range and other criteria",
};

export const EXPORT_SESSIONS_SUCCESS_RESPONSE = {
  description: "CSV file with sessions data",
};

export const EXPORT_SESSIONS_BAD_REQUEST_RESPONSE = {
  description: "Invalid query parameters",
};

export const EXPORT_SESSIONS_INTERNAL_ERROR_RESPONSE = {
  description: "Failed to export sessions",
};

// Export Students Endpoint
export const EXPORT_STUDENTS_API_OPERATION = {
  summary: "Export students as CSV",
  description:
    "Exports students data to CSV format with optional filters for various student attributes",
};

export const EXPORT_STUDENTS_SUCCESS_RESPONSE = {
  description: "CSV file with students data",
};

export const EXPORT_STUDENTS_BAD_REQUEST_RESPONSE = {
  description: "Invalid query parameters",
};

export const EXPORT_STUDENTS_INTERNAL_ERROR_RESPONSE = {
  description: "Failed to export students",
};
