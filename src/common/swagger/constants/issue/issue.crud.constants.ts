import {
  ISSUE_CREATED_SUCCESSFULLY,
  ISSUE_UPDATED_SUCCESSFULLY,
  ISSUE_DELETED_SUCCESSFULLY,
  ISSUE_ASSIGNED_SUCCESSFULLY,
  ISSUE_REMOVED_SUCCESSFULLY,
} from "@message/error.messages";

export const CREATE_ISSUE_API_OPERATION = {
  summary: "Create a new issue",
  description: "Creates a new issue in the system.",
};

export const CREATE_ISSUE_SUCCESS_RESPONSE = {
  description: ISSUE_CREATED_SUCCESSFULLY,
  schema: {
    example: {
      id: "uuid-here",
      title: "Login Issues",
      category: "Technical",
      description: "User cannot login to the system",
      isDeleted: false,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    },
  },
};

export const UPDATE_ISSUE_API_OPERATION = {
  summary: "Update an existing issue",
  description: "Updates issue details by ID.",
};

export const UPDATE_ISSUE_SUCCESS_RESPONSE = {
  description: ISSUE_UPDATED_SUCCESSFULLY,
  schema: {
    example: {
      id: "uuid-here",
      title: "Login Issues",
      category: "Technical",
      description: "User cannot login to the system",
      isDeleted: false,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    },
  },
};

export const DELETE_ISSUE_API_OPERATION = {
  summary: "Delete an issue",
  description: "Deletes an issue by ID.",
};

export const DELETE_ISSUE_SUCCESS_RESPONSE = {
  description: ISSUE_DELETED_SUCCESSFULLY,
  schema: {
    example: { success: true },
  },
};

export const GET_ALL_ISSUES_API_OPERATION = {
  summary: "Get all issues",
  description:
    "Returns a paginated list of all active issues with optional search functionality.",
};

export const GET_ALL_ISSUES_SUCCESS_RESPONSE = {
  description: "Paginated list of issues",
  schema: {
    example: {
      data: [
        {
          id: "uuid-here",
          title: "Login Issues",
          category: "Technical",
          description: "User cannot login to the system",
          createdAt: "2024-01-01T00:00:00.000Z",
          updatedAt: "2024-01-01T00:00:00.000Z",
          createdBy: "creator-uuid-here",
          updatedBy: "updater-uuid-here",
        },
      ],
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
      hasNext: true,
      hasPrev: false,
    },
  },
};

export const GET_ISSUE_BY_ID_API_OPERATION = {
  summary: "Get issue by ID",
  description: "Returns an issue by their ID.",
};

export const GET_ISSUE_BY_ID_SUCCESS_RESPONSE = {
  description: "Issue details",
  schema: { $ref: "#/components/schemas/CreateIssueDto" },
};

export const GET_ISSUES_BY_CATEGORY_API_OPERATION = {
  summary: "Get issues by category",
  description: "Returns issues filtered by category.",
};

export const GET_ISSUES_BY_CATEGORY_SUCCESS_RESPONSE = {
  description: "List of issues by category",
  schema: {
    type: "array",
    items: { $ref: "#/components/schemas/CreateIssueDto" },
  },
};

export const ASSIGN_ISSUE_TO_STUDENT_API_OPERATION = {
  summary: "Assign issue to student",
  description: "Assigns an issue to a student.",
};

export const ASSIGN_ISSUE_TO_STUDENT_SUCCESS_RESPONSE = {
  description: ISSUE_ASSIGNED_SUCCESSFULLY,
  schema: {
    example: {
      success: true,
      message: ISSUE_ASSIGNED_SUCCESSFULLY,
    },
  },
};

export const REMOVE_ISSUE_FROM_STUDENT_API_OPERATION = {
  summary: "Remove issue from student",
  description: "Removes an issue assignment from a student.",
};

export const REMOVE_ISSUE_FROM_STUDENT_SUCCESS_RESPONSE = {
  description: ISSUE_REMOVED_SUCCESSFULLY,
  schema: {
    example: {
      success: true,
      message: ISSUE_REMOVED_SUCCESSFULLY,
    },
  },
};

export const GET_STUDENT_ISSUES_API_OPERATION = {
  summary: "Get student issues",
  description: "Returns all issues assigned to a specific student.",
};

export const GET_STUDENT_ISSUES_SUCCESS_RESPONSE = {
  description: "List of student issues",
  schema: {
    type: "array",
    items: {
      example: {
        id: "uuid-here",
        studentId: "student-uuid-here",
        issueId: "issue-uuid-here",
        issue: {
          id: "issue-uuid-here",
          title: "Login Issues",
          category: "Technical",
          description: "User cannot login to the system",
        },
        createdAt: "2024-01-01T00:00:00.000Z",
      },
    },
  },
};

export const GET_ISSUE_STUDENTS_API_OPERATION = {
  summary: "Get issue students",
  description: "Returns all students assigned to a specific issue.",
};

export const GET_ISSUE_STUDENTS_SUCCESS_RESPONSE = {
  description: "List of issue students",
  schema: {
    type: "array",
    items: {
      example: {
        id: "uuid-here",
        studentId: "student-uuid-here",
        issueId: "issue-uuid-here",
        student: {
          id: "student-uuid-here",
          firstName: "John",
          lastName: "Doe",
          email: "john.doe@example.com",
        },
        createdAt: "2024-01-01T00:00:00.000Z",
      },
    },
  },
};

export const UPDATE_STUDENT_ISSUES_API_OPERATION = {
  summary: "Update student issues",
  description:
    "Replaces all issue assignments for a student with the provided issue IDs. Removes all existing assignments and creates new ones.",
};

export const UPDATE_STUDENT_ISSUES_SUCCESS_RESPONSE = {
  description: "Student issues updated successfully",
  schema: {
    example: {
      success: true,
      message: "Student issues updated successfully",
      issues: [
        {
          id: "uuid-here",
          studentId: "student-uuid-here",
          issueId: "issue-uuid-here",
          createdAt: "2024-01-01T00:00:00.000Z",
        },
        {
          id: "uuid-here-2",
          studentId: "student-uuid-here",
          issueId: "issue-uuid-here-2",
          createdAt: "2024-01-01T00:00:00.000Z",
        },
      ],
    },
  },
};
