export const CREATE_ASSIGNMENT_SESSION_API_OPERATION = {
  summary: "Create a new assignment session",
  description:
    "Creates a new assignment session for a specific assignment, student, and tutor.",
};

export const CREATE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE = {
  description: "Assignment session created successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      assignmentId: "550e8400-e29b-41d4-a716-446655440001",
      tutorId: "550e8400-e29b-41d4-a716-446655440003",
      date: "2025-09-22",
      startTime: "10:00",
      endTime: "11:00",
      duration: 60,
      payment: null,
      status: "scheduled",
      notes: "Math tutoring session for calculus problems",
      isDeleted: false,
      createdAt: "2025-09-22T09:00:00.000Z",
      updatedAt: "2025-09-22T09:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: null,
      assignment: {
        id: "550e8400-e29b-41d4-a716-446655440001",
        title: "Calculus Assignment 1",
        description: "Complete calculus problems",
        duration: 3600,
        status: "active",
      },
      tutor: {
        id: "550e8400-e29b-41d4-a716-446655440003",
        firstName: "Jane",
        lastName: "Smith",
        email: "jane.smith@example.com",
      },
    },
  },
};

export const UPDATE_ASSIGNMENT_SESSION_API_OPERATION = {
  summary: "Update an existing assignment session",
  description: "Updates assignment session details by ID.",
};

export const UPDATE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE = {
  description: "Assignment session updated successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      assignmentId: "550e8400-e29b-41d4-a716-446655440001",
      tutorId: "550e8400-e29b-41d4-a716-446655440003",
      date: "2025-09-22",
      startTime: "10:00",
      endTime: "11:00",
      duration: 60,
      payment: 50.0,
      status: "completed",
      notes: "Student struggled with integration by parts",
      isDeleted: false,
      createdAt: "2025-09-22T09:00:00.000Z",
      updatedAt: "2025-09-22T11:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: "550e8400-e29b-41d4-a716-446655440003",
      assignment: {
        id: "550e8400-e29b-41d4-a716-446655440001",
        title: "Calculus Assignment 1",
        description: "Complete calculus problems",
        duration: 3600,
        status: "active",
      },
      tutor: {
        id: "550e8400-e29b-41d4-a716-446655440003",
        firstName: "Jane",
        lastName: "Smith",
        email: "jane.smith@example.com",
      },
    },
  },
};

export const DELETE_ASSIGNMENT_SESSION_API_OPERATION = {
  summary: "Delete an assignment session",
  description:
    "Soft deletes an assignment session by setting isDeleted to true.",
};

export const DELETE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE = {
  description: "Assignment session deleted successfully",
  schema: {
    example: { success: true },
  },
};

export const GET_ASSIGNMENT_SESSION_BY_ID_API_OPERATION = {
  summary: "Get assignment session by ID",
  description: "Returns an assignment session by its ID.",
};

export const GET_ASSIGNMENT_SESSION_BY_ID_SUCCESS_RESPONSE = {
  description: "Assignment session details",
  schema: { $ref: "#/components/schemas/CreateAssignmentSessionDto" },
};

export const GET_ASSIGNMENT_SESSIONS_BY_ASSIGNMENT_ID_API_OPERATION = {
  summary: "Get assignment sessions by assignment ID",
  description: "Returns all assignment sessions for a specific assignment.",
};

export const GET_ASSIGNMENT_SESSIONS_BY_ASSIGNMENT_ID_SUCCESS_RESPONSE = {
  description: "List of assignment sessions for the assignment",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/CreateAssignmentSessionDto" },
  },
};

export const GET_MY_SESSIONS_API_OPERATION = {
  summary: "Get my (tutor) sessions",
  description:
    "Returns paginated assignment sessions for the authenticated tutor with optional date filtering.",
};

export const GET_MY_SESSIONS_SUCCESS_RESPONSE = {
  description: "Paginated list of assignment sessions for the tutor",
};

export const GET_ALL_SESSIONS_API_OPERATION = {
  summary: "Get all assignment sessions",
  description:
    "Returns paginated assignment sessions with optional date filtering.",
};

export const GET_ALL_SESSIONS_SUCCESS_RESPONSE = {
  description: "Paginated list of all assignment sessions",
};
