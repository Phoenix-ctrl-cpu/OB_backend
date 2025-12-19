export const CREATE_ASSIGNMENT_API_OPERATION = {
  summary: "Create a new assignment",
  description: "Creates a new assignment in the system.",
};

export const CREATE_ASSIGNMENT_SUCCESS_RESPONSE = {
  description: "Assignment created successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      pId: 28501,
      title: "Math Assignment 1",
      description: "Complete calculus problems",
      duration: 3600,
      tutorId: "550e8400-e29b-41d4-a716-446655440001",
      status: "active",
      clientRate: 50,
      tutorRate: 40,
      isDeleted: false,
      createdAt: "2025-09-05T10:00:00.000Z",
      updatedAt: "2025-09-05T10:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: null,
    },
  },
};

export const UPDATE_ASSIGNMENT_API_OPERATION = {
  summary: "Update an existing assignment",
  description: "Updates assignment details by ID.",
};

export const UPDATE_ASSIGNMENT_SUCCESS_RESPONSE = {
  description: "Assignment updated successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      pId: 28502,
      title: "Advanced Math Assignment",
      description: "Complete advanced calculus problems",
      duration: 7200,
      tutorId: "550e8400-e29b-41d4-a716-446655440001",
      status: "active",
      clientRate: 60,
      tutorRate: 50,
      isDeleted: false,
      createdAt: "2025-09-05T10:00:00.000Z",
      updatedAt: "2025-09-05T11:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: "550e8400-e29b-41d4-a716-446655440001",
    },
  },
};

export const DELETE_ASSIGNMENT_API_OPERATION = {
  summary: "Delete an assignment",
  description: "Soft deletes an assignment by setting isDeleted to true.",
};

export const DELETE_ASSIGNMENT_SUCCESS_RESPONSE = {
  description: "Assignment deleted successfully",
  schema: {
    example: { success: true },
  },
};

// Assignment Student operations
export const ADD_STUDENT_TO_ASSIGNMENT_API_OPERATION = {
  summary: "Add student to assignment",
  description: "Creates a relationship between a student and an assignment.",
};

export const ADD_STUDENT_TO_ASSIGNMENT_SUCCESS_RESPONSE = {
  description: "Student added to assignment successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      assignmentId: "550e8400-e29b-41d4-a716-446655440001",
      studentId: "550e8400-e29b-41d4-a716-446655440002",
      status: "active",
      targetDate: "2025-12-31",
      completionDate: null,
      createdAt: "2025-09-05T10:00:00.000Z",
      updatedAt: "2025-09-05T10:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: null,
    },
  },
};

export const UPDATE_ASSIGNMENT_STUDENT_API_OPERATION = {
  summary: "Update assignment student relationship",
  description: "Updates an assignment-student relationship by ID.",
};

export const UPDATE_ASSIGNMENT_STUDENT_SUCCESS_RESPONSE = {
  description: "Assignment student relationship updated successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      assignmentId: "550e8400-e29b-41d4-a716-446655440001",
      studentId: "550e8400-e29b-41d4-a716-446655440002",
      status: "completed",
      targetDate: "2025-12-31",
      completionDate: "2025-12-30",
      createdAt: "2025-09-05T10:00:00.000Z",
      updatedAt: "2025-09-05T11:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: "550e8400-e29b-41d4-a716-446655440001",
    },
  },
};

export const REMOVE_STUDENT_FROM_ASSIGNMENT_API_OPERATION = {
  summary: "Remove student from assignment",
  description: "Removes a student from an assignment.",
};

export const REMOVE_STUDENT_FROM_ASSIGNMENT_SUCCESS_RESPONSE = {
  description: "Student removed from assignment successfully",
  schema: {
    example: { success: true },
  },
};

// Assignment Subject operations
export const ADD_SUBJECT_TO_ASSIGNMENT_API_OPERATION = {
  summary: "Add subject to assignment",
  description: "Creates a relationship between a subject and an assignment.",
};

export const ADD_SUBJECT_TO_ASSIGNMENT_SUCCESS_RESPONSE = {
  description: "Subject added to assignment successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      assignmentId: "550e8400-e29b-41d4-a716-446655440001",
      subjectId: "550e8400-e29b-41d4-a716-446655440002",
      createdAt: "2025-09-05T10:00:00.000Z",
      updatedAt: "2025-09-05T10:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: null,
    },
  },
};

export const UPDATE_ASSIGNMENT_SUBJECT_API_OPERATION = {
  summary: "Update assignment subject relationship",
  description: "Updates an assignment-subject relationship by ID.",
};

export const UPDATE_ASSIGNMENT_SUBJECT_SUCCESS_RESPONSE = {
  description: "Assignment subject relationship updated successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      assignmentId: "550e8400-e29b-41d4-a716-446655440001",
      subjectId: "550e8400-e29b-41d4-a716-446655440002",
      createdAt: "2025-09-05T10:00:00.000Z",
      updatedAt: "2025-09-05T11:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: "550e8400-e29b-41d4-a716-446655440001",
    },
  },
};

export const REMOVE_SUBJECT_FROM_ASSIGNMENT_API_OPERATION = {
  summary: "Remove subject from assignment",
  description: "Removes a subject from an assignment.",
};

export const REMOVE_SUBJECT_FROM_ASSIGNMENT_SUCCESS_RESPONSE = {
  description: "Subject removed from assignment successfully",
  schema: {
    example: { success: true },
  },
};

export const GET_ALL_ASSIGNMENTS_API_OPERATION = {
  summary: "Get all assignments",
  description: "Returns a list of all assignments that are not deleted.",
};

export const GET_ALL_ASSIGNMENTS_SUCCESS_RESPONSE = {
  description: "List of assignments",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/CreateAssignmentDto" },
  },
};

export const GET_ASSIGNMENT_BY_ID_API_OPERATION = {
  summary: "Get assignment by ID",
  description:
    "Returns an assignment by its ID, including all students and their parent information.",
};

export const GET_ASSIGNMENT_BY_ID_SUCCESS_RESPONSE = {
  description: "Assignment details",
  schema: { $ref: "#/components/schemas/CreateAssignmentDto" },
};

export const GET_ASSIGNMENTS_BY_TUTOR_ID_API_OPERATION = {
  summary: "Get assignments by tutor ID (logged-in tutor)",
  description: "Returns all assignments for the currently logged-in tutor.",
};

export const GET_ASSIGNMENTS_BY_TUTOR_ID_SUCCESS_RESPONSE = {
  description: "List of assignments for the tutor",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/CreateAssignmentDto" },
  },
};

export const GET_ASSIGNMENTS_BY_SPECIFIC_TUTOR_ID_API_OPERATION = {
  summary: "Get assignments by specific tutor ID",
  description:
    "Returns all assignments for any specific tutor (requires tutorId parameter).",
};

export const GET_ASSIGNMENTS_BY_SPECIFIC_TUTOR_ID_SUCCESS_RESPONSE = {
  description: "Paginated list of assignments for the specified tutor",
  schema: {
    type: "object",
    properties: {
      data: {
        type: "array",
        items: { $ref: "#/components/schemas/CreateAssignmentDto" },
      },
      page: { type: "number" },
      limit: { type: "number" },
      total: { type: "number" },
      totalPages: { type: "number" },
      hasNext: { type: "boolean" },
      hasPrev: { type: "boolean" },
    },
  },
};

export const GET_ASSIGNMENTS_BY_STATUS_API_OPERATION = {
  summary: "Get assignments by status",
  description: "Returns all assignments with a specific status.",
};

export const GET_ASSIGNMENTS_BY_STATUS_SUCCESS_RESPONSE = {
  description: "List of assignments with the specified status",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/CreateAssignmentDto" },
  },
};

// Assignment Student Get operations
export const GET_ALL_ASSIGNMENT_STUDENTS_API_OPERATION = {
  summary: "Get all assignment students",
  description: "Returns all assignment-student relationships.",
};

export const GET_ALL_ASSIGNMENT_STUDENTS_SUCCESS_RESPONSE = {
  description: "List of assignment-student relationships",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/CreateAssignmentStudentDto" },
  },
};

export const GET_ASSIGNMENT_STUDENT_BY_ID_API_OPERATION = {
  summary: "Get assignment student by ID",
  description: "Returns a specific assignment-student relationship by ID.",
};

export const GET_ASSIGNMENT_STUDENT_BY_ID_SUCCESS_RESPONSE = {
  description: "Assignment student relationship details",
  schema: { $ref: "#/components/schemas/CreateAssignmentStudentDto" },
};

export const GET_STUDENTS_BY_ASSIGNMENT_ID_API_OPERATION = {
  summary: "Get students by assignment ID",
  description:
    "Returns all students for a specific assignment, including their associated issues and parent information.",
};

export const GET_STUDENTS_BY_ASSIGNMENT_ID_SUCCESS_RESPONSE = {
  description:
    "List of students for the assignment with their issues, issue categories, and parent details",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/CreateAssignmentStudentDto" },
  },
};

export const GET_ASSIGNMENTS_BY_STUDENT_ID_API_OPERATION = {
  summary: "Get assignments by student ID",
  description: "Returns all assignments for a specific student.",
};

export const GET_ASSIGNMENTS_BY_STUDENT_ID_SUCCESS_RESPONSE = {
  description: "List of assignments for the student",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/CreateAssignmentStudentDto" },
  },
};

// Assignment Subject Get operations
export const GET_ALL_ASSIGNMENT_SUBJECTS_API_OPERATION = {
  summary: "Get all assignment subjects",
  description: "Returns all assignment-subject relationships.",
};

export const GET_ALL_ASSIGNMENT_SUBJECTS_SUCCESS_RESPONSE = {
  description: "List of assignment-subject relationships",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/CreateAssignmentSubjectDto" },
  },
};

export const GET_ASSIGNMENT_SUBJECT_BY_ID_API_OPERATION = {
  summary: "Get assignment subject by ID",
  description: "Returns a specific assignment-subject relationship by ID.",
};

export const GET_ASSIGNMENT_SUBJECT_BY_ID_SUCCESS_RESPONSE = {
  description: "Assignment subject relationship details",
  schema: { $ref: "#/components/schemas/CreateAssignmentSubjectDto" },
};

export const GET_SUBJECTS_BY_ASSIGNMENT_ID_API_OPERATION = {
  summary: "Get subjects by assignment ID",
  description: "Returns all subjects for a specific assignment.",
};

export const GET_SUBJECTS_BY_ASSIGNMENT_ID_SUCCESS_RESPONSE = {
  description: "List of subjects for the assignment",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/CreateAssignmentSubjectDto" },
  },
};

export const GET_ASSIGNMENTS_BY_SUBJECT_ID_API_OPERATION = {
  summary: "Get assignments by subject ID (paginated)",
  description:
    "Returns paginated list of assignments for a specific subject with optional filtering by status, date range, and search.",
};

export const GET_ASSIGNMENTS_BY_SUBJECT_ID_SUCCESS_RESPONSE = {
  description: "Paginated list of assignments for the subject",
  schema: {
    type: "object",
    properties: {
      data: {
        type: "array",
        items: { $ref: "#/components/schemas/CreateAssignmentSubjectDto" },
      },
      page: {
        type: "number",
        example: 1,
        description: "Current page number",
      },
      limit: {
        type: "number",
        example: 10,
        description: "Number of items per page",
      },
      total: {
        type: "number",
        example: 25,
        description: "Total number of items",
      },
      totalPages: {
        type: "number",
        example: 3,
        description: "Total number of pages",
      },
      hasNext: {
        type: "boolean",
        example: true,
        description: "Whether there is a next page",
      },
      hasPrev: {
        type: "boolean",
        example: false,
        description: "Whether there is a previous page",
      },
    },
  },
};

// Assignment Status operations
export const TOGGLE_ASSIGNMENT_STATUS_API_OPERATION = {
  summary: "Toggle assignment status",
  description: "Toggles assignment status between 'active' and 'inactive'.",
};

export const TOGGLE_ASSIGNMENT_STATUS_SUCCESS_RESPONSE = {
  description: "Assignment status toggled successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      pId: 28503,
      title: "Math Assignment 1",
      description: "Complete calculus problems",
      duration: 3600,
      tutorId: "550e8400-e29b-41d4-a716-446655440001",
      status: "active",
      clientRate: 50,
      tutorRate: 40,
      isDeleted: false,
      createdAt: "2025-09-05T10:00:00.000Z",
      updatedAt: "2025-09-05T12:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: "550e8400-e29b-41d4-a716-446655440001",
    },
  },
};

// Assignment with Students and Parents operations
export const GET_ASSIGNMENT_WITH_STUDENTS_AND_PARENTS_API_OPERATION = {
  summary: "Get assignment with students and their parents",
  description:
    "Retrieves a specific assignment by ID along with all assigned students and their parent information",
};

export const GET_ASSIGNMENT_WITH_STUDENTS_AND_PARENTS_SUCCESS_RESPONSE = {
  description: "Assignment retrieved successfully with students and parents",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      pId: 28504,
      title: "Math Assignment 1",
      description: "Complete calculus problems",
      duration: 3600,
      tutorId: "550e8400-e29b-41d4-a716-446655440001",
      status: "active",
      clientRate: 50,
      tutorRate: 40,
      isDeleted: false,
      createdAt: "2025-09-05T10:00:00.000Z",
      updatedAt: "2025-09-05T10:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: null,
      tutor: {
        id: "550e8400-e29b-41d4-a716-446655440001",
        email: "tutor@example.com",
        firstName: "John",
        lastName: "Doe",
        type: "tutor",
        status: "active",
      },
      students: [
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          studentId: "550e8400-e29b-41d4-a716-446655440003",
          status: "active",
          targetDate: "2025-12-31",
          completionDate: null,
          createdAt: "2025-09-05T10:00:00.000Z",
          updatedAt: "2025-09-05T10:00:00.000Z",
          student: {
            id: "550e8400-e29b-41d4-a716-446655440003",
            email: "student@example.com",
            firstName: "Jane",
            lastName: "Smith",
            type: "student",
            status: "active",
          },
          parents: [
            {
              id: "550e8400-e29b-41d4-a716-446655440004",
              email: "parent@example.com",
              firstName: "Robert",
              lastName: "Smith",
              type: "parent",
              status: "active",
            },
            {
              id: "550e8400-e29b-41d4-a716-446655440005",
              email: "parent2@example.com",
              firstName: "Mary",
              lastName: "Smith",
              type: "parent",
              status: "active",
            },
          ],
        },
      ],
      subjects: [
        {
          id: "550e8400-e29b-41d4-a716-446655440006",
          subjectId: "550e8400-e29b-41d4-a716-446655440007",
          createdAt: "2025-09-05T10:00:00.000Z",
          updatedAt: "2025-09-05T10:00:00.000Z",
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440007",
            name: "Mathematics",
            description: "Advanced Mathematics",
          },
        },
      ],
    },
  },
};
