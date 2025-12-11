import {
  PARENT_CREATED_SUCCESSFULLY,
  PARENT_UPDATED_SUCCESSFULLY,
  PARENT_DELETED_SUCCESSFULLY,
} from "@message/error.messages";

export const CREATE_PARENT_API_OPERATION = {
  summary: "Create a new parent",
  description:
    "Creates a new parent in the system. Optionally accepts a studentId as a query parameter (e.g., ?studentId=uuid) to automatically link the parent with a student.",
};

export const CREATE_PARENT_SUCCESS_RESPONSE = {
  description: PARENT_CREATED_SUCCESSFULLY,
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      email: "jane.doe@example.com",
      firstName: "Jane",
      lastName: "Doe",
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zip: "10001",
      mobilePhone: "+1234567890",
      homePhone: "+1234567891",
      workPhone: "+1234567892",
      isDeleted: false,
      createdAt: "2025-01-15T10:00:00.000Z",
      updatedAt: "2025-01-15T10:00:00.000Z",
      createdBy: null,
      updatedBy: null,
      students: [],
    },
  },
};

export const UPDATE_PARENT_API_OPERATION = {
  summary: "Update an existing parent",
  description: "Updates parent details by ID.",
};

export const UPDATE_PARENT_SUCCESS_RESPONSE = {
  description: PARENT_UPDATED_SUCCESSFULLY,
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      email: "jane.doe@example.com",
      firstName: "Jane",
      lastName: "Doe",
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zip: "10001",
      mobilePhone: "+1234567890",
      homePhone: "+1234567891",
      workPhone: "+1234567892",
      isDeleted: false,
      createdAt: "2025-01-15T10:00:00.000Z",
      updatedAt: "2025-01-15T12:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: "550e8400-e29b-41d4-a716-446655440001",
      students: [],
    },
  },
};

export const DELETE_PARENT_API_OPERATION = {
  summary: "Delete a parent",
  description: "Deletes a parent by ID.",
};

export const DELETE_PARENT_SUCCESS_RESPONSE = {
  description: PARENT_DELETED_SUCCESSFULLY,
  schema: {
    example: { success: true },
  },
};

export const GET_ALL_PARENTS_API_OPERATION = {
  summary: "Get all parents with pagination, search, and advanced filtering",
  description:
    "Returns a paginated list of parents with optional search across firstName, lastName, and email. Supports filtering by city, state, and date range. All filters are optional and can be combined.",
};

export const GET_ALL_PARENTS_SUCCESS_RESPONSE = {
  description: "Paginated list of parents",
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440000",
          email: "jane.doe@example.com",
          firstName: "Jane",
          lastName: "Doe",
          street: "123 Main St",
          city: "New York",
          state: "NY",
          zip: "10001",
          mobilePhone: "+1234567890",
          homePhone: "+1234567891",
          workPhone: "+1234567892",
          isDeleted: false,
          createdAt: "2025-01-15T10:00:00.000Z",
          updatedAt: "2025-01-15T12:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440001",
          updatedBy: "550e8400-e29b-41d4-a716-446655440001",
          students: [],
        },
      ],
      page: 1,
      limit: 10,
      total: 100,
      totalPages: 10,
    },
  },
};

export const GET_PARENT_BY_ID_API_OPERATION = {
  summary: "Get parent by ID",
  description: "Returns a parent by their ID.",
};

export const GET_PARENT_BY_ID_SUCCESS_RESPONSE = {
  description: "Parent details",
  schema: { $ref: "#/components/schemas/ParentResponseDto" },
};

export const GET_PARENT_BY_EMAIL_API_OPERATION = {
  summary: "Get parent by email",
  description: "Returns a parent by their email address.",
};

export const GET_PARENT_BY_EMAIL_SUCCESS_RESPONSE = {
  description: "Parent details",
  schema: { $ref: "#/components/schemas/ParentResponseDto" },
};

export const GET_PARENT_WITH_STUDENTS_API_OPERATION = {
  summary: "Get parent with students",
  description: "Returns a parent along with their associated students.",
};

export const GET_PARENT_WITH_STUDENTS_SUCCESS_RESPONSE = {
  description: "Parent details with students",
  schema: { $ref: "#/components/schemas/ParentWithStudentsResponseDto" },
};

export const SOFT_DELETE_PARENT_API_OPERATION = {
  summary: "Soft delete a parent",
  description:
    "Soft deletes a parent by ID (marks as deleted but keeps the record).",
};

export const SOFT_DELETE_PARENT_SUCCESS_RESPONSE = {
  description: PARENT_DELETED_SUCCESSFULLY,
  schema: {
    example: { success: true },
  },
};
