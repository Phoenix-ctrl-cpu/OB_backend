// Shared example data structures
const BASE_SESSION_ID = "550e8400-e29b-41d4-a716-446655440000";
const BASE_ASSIGNMENT_ID = "550e8400-e29b-41d4-a716-446655440001";
const BASE_TUTOR_ID = "550e8400-e29b-41d4-a716-446655440003";
const BASE_USER_ID = "550e8400-e29b-41d4-a716-446655440001";

const EXAMPLE_ASSIGNMENT = {
  id: BASE_ASSIGNMENT_ID,
  pId: 28505,
  title: "Calculus Assignment 1",
  description: "Complete calculus problems",
  duration: 3600,
  status: "active",
};

const EXAMPLE_TUTOR = {
  id: BASE_TUTOR_ID,
  firstName: "Jane",
  lastName: "Smith",
  email: "jane.smith@example.com",
};

// Helper function to create session example
function createSessionExample(overrides: {
  payment?: number | null;
  status: string;
  notes: string;
  updatedAt?: string;
  updatedBy?: string | null;
}) {
  return {
    id: BASE_SESSION_ID,
    pId: 180001,
    assignmentId: BASE_ASSIGNMENT_ID,
    tutorId: BASE_TUTOR_ID,
    date: "2025-09-22",
    startTime: "10:00",
    endTime: "11:00",
    duration: 60,
    payment: overrides.payment ?? null,
    status: overrides.status,
    notes: overrides.notes,
    isDeleted: false,
    createdAt: "2025-09-22T09:00:00.000Z",
    updatedAt: overrides.updatedAt ?? "2025-09-22T09:00:00.000Z",
    createdBy: BASE_USER_ID,
    updatedBy: overrides.updatedBy ?? null,
    assignment: EXAMPLE_ASSIGNMENT,
    tutor: EXAMPLE_TUTOR,
  };
}

export const CREATE_ASSIGNMENT_SESSION_API_OPERATION = {
  summary: "Create a new assignment session",
  description:
    "Creates a new assignment session for a specific assignment, student, and tutor.",
};

export const CREATE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE = {
  description: "Assignment session created successfully",
  schema: {
    example: createSessionExample({
      payment: null,
      status: "scheduled",
      notes: "Math tutoring session for calculus problems",
      updatedBy: null,
    }),
  },
};

export const UPDATE_ASSIGNMENT_SESSION_API_OPERATION = {
  summary: "Update an existing assignment session",
  description: "Updates assignment session details by ID.",
};

export const UPDATE_ASSIGNMENT_SESSION_SUCCESS_RESPONSE = {
  description: "Assignment session updated successfully",
  schema: {
    example: createSessionExample({
      payment: 50,
      status: "completed",
      notes: "Student struggled with integration by parts",
      updatedAt: "2025-09-22T11:00:00.000Z",
      updatedBy: BASE_TUTOR_ID,
    }),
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

// Helper function to create version example
function createVersionExample(overrides: {
  id: string;
  event: "update" | "destroy";
  endTime: string;
  duration: number;
  clientPayment: number;
  tutorPayment: number;
  status: string;
  notes: string;
  versionCreatedAt: string;
}) {
  return {
    id: overrides.id,
    sessionId: BASE_SESSION_ID,
    event: overrides.event,
    assignmentId: BASE_ASSIGNMENT_ID,
    tutorId: BASE_TUTOR_ID,
    date: "2024-09-22",
    startTime: "10:00",
    endTime: overrides.endTime,
    duration: overrides.duration,
    clientPayment: overrides.clientPayment,
    tutorPayment: overrides.tutorPayment,
    status: overrides.status,
    notes: overrides.notes,
    isDeleted: false,
    versionCreatedAt: overrides.versionCreatedAt,
    versionCreatedBy: "550e8400-e29b-41d4-a716-446655440005",
  };
}

export const GET_SESSION_VERSION_HISTORY_API_OPERATION = {
  summary: "Get version history for a session",
  description:
    "Retrieves all version history records for a specific assignment session. Versions are created whenever a session is updated or deleted, allowing you to track changes over time.",
};

export const GET_SESSION_VERSION_HISTORY_SUCCESS_RESPONSE = {
  description: "Version history retrieved successfully",
  schema: {
    example: {
      sessionId: BASE_SESSION_ID,
      totalVersions: 3,
      versions: [
        createVersionExample({
          id: "550e8400-e29b-41d4-a716-446655440010",
          event: "destroy",
          endTime: "11:30",
          duration: 90,
          clientPayment: 75,
          tutorPayment: 60,
          status: "completed",
          notes: "Session completed successfully",
          versionCreatedAt: "2024-09-23T15:00:00.000Z",
        }),
        createVersionExample({
          id: "550e8400-e29b-41d4-a716-446655440011",
          event: "update",
          endTime: "11:30",
          duration: 90,
          clientPayment: 75,
          tutorPayment: 60,
          status: "in_progress",
          notes: "Updated duration",
          versionCreatedAt: "2024-09-23T14:30:00.000Z",
        }),
        createVersionExample({
          id: "550e8400-e29b-41d4-a716-446655440012",
          event: "update",
          endTime: "11:00",
          duration: 60,
          clientPayment: 50,
          tutorPayment: 40,
          status: "scheduled",
          notes: "Initial session",
          versionCreatedAt: "2024-09-23T10:00:00.000Z",
        }),
      ],
    },
  },
};
