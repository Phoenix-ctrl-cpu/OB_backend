import {
  STUDENT_CREATED_SUCCESSFULLY,
  STUDENT_UPDATED_SUCCESSFULLY,
  STUDENT_DELETED_SUCCESSFULLY,
} from "@message/error.messages";

export const CREATE_STUDENT_API_OPERATION = {
  summary: "Create a new student",
  description: "Creates a new student in the system.",
};

export const CREATE_STUDENT_SUCCESS_RESPONSE = {
  description: STUDENT_CREATED_SUCCESSFULLY,
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      email: "john.doe@example.com",
      firstName: "John",
      lastName: "Doe",
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zip: "10001",
      school: "Lincoln High School",
      grade: "10th Grade",
      gender: "male",
      notes: "Student notes",
      mobilePhone: "+1234567890",
      homePhone: "+1234567891",
      dateOfBirth: "2010-05-15",
      status: "active",
      isDeleted: false,
      createdAt: "2025-01-15T10:00:00.000Z",
      updatedAt: "2025-01-15T10:00:00.000Z",
      createdBy: null,
      updatedBy: null,
      parents: [],
    },
  },
};

export const UPDATE_STUDENT_API_OPERATION = {
  summary: "Update an existing student",
  description: "Updates student details by ID.",
};

export const UPDATE_STUDENT_SUCCESS_RESPONSE = {
  description: STUDENT_UPDATED_SUCCESSFULLY,
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      email: "john.doe@example.com",
      firstName: "John",
      lastName: "Doe",
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zip: "10001",
      school: "Lincoln High School",
      grade: "10th Grade",
      gender: "male",
      notes: "Updated student notes",
      mobilePhone: "+1234567890",
      homePhone: "+1234567891",
      dateOfBirth: "2010-05-15",
      status: "active",
      isDeleted: false,
      createdAt: "2025-01-15T10:00:00.000Z",
      updatedAt: "2025-01-15T12:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: "550e8400-e29b-41d4-a716-446655440001",
      parents: [],
    },
  },
};

export const DELETE_STUDENT_API_OPERATION = {
  summary: "Delete a student",
  description: "Deletes a student by ID.",
};

export const DELETE_STUDENT_SUCCESS_RESPONSE = {
  description: STUDENT_DELETED_SUCCESSFULLY,
  schema: {
    example: { success: true },
  },
};

export const GET_ALL_STUDENTS_API_OPERATION = {
  summary: "Get all students with pagination, search, and advanced filtering",
  description:
    "Returns a paginated list of students with optional search across firstName, lastName, and email. Supports filtering by status, gender, grade, school, city, state, and date range. All filters are optional and can be combined.",
};

export const GET_ALL_STUDENTS_SUCCESS_RESPONSE = {
  description: "Paginated list of students",
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440000",
          email: "john.doe@example.com",
          firstName: "John",
          lastName: "Doe",
          street: "123 Main St",
          city: "New York",
          state: "NY",
          zip: "10001",
          school: "Lincoln High School",
          grade: "10th Grade",
          gender: "male",
          notes: "Student notes",
          mobilePhone: "+1234567890",
          homePhone: "+1234567891",
          dateOfBirth: "2010-05-15",
          status: "active",
          isDeleted: false,
          createdAt: "2025-01-15T10:00:00.000Z",
          updatedAt: "2025-01-15T12:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440001",
          updatedBy: "550e8400-e29b-41d4-a716-446655440001",
          parents: [],
        },
      ],
      page: 1,
      limit: 10,
      total: 100,
      totalPages: 10,
    },
  },
};

export const GET_STUDENT_BY_ID_API_OPERATION = {
  summary: "Get student by ID",
  description: "Returns a student by their ID.",
};

export const GET_STUDENT_BY_ID_SUCCESS_RESPONSE = {
  description: "Student details",
  schema: { $ref: "#/components/schemas/StudentResponseDto" },
};

export const GET_STUDENT_BY_EMAIL_API_OPERATION = {
  summary: "Get student by email",
  description: "Returns a student by their email address.",
};

export const GET_STUDENT_BY_EMAIL_SUCCESS_RESPONSE = {
  description: "Student details",
  schema: { $ref: "#/components/schemas/StudentResponseDto" },
};

export const SOFT_DELETE_STUDENT_API_OPERATION = {
  summary: "Soft delete a student",
  description:
    "Soft deletes a student by ID (marks as deleted but keeps the record).",
};

export const SOFT_DELETE_STUDENT_SUCCESS_RESPONSE = {
  description: STUDENT_DELETED_SUCCESSFULLY,
  schema: {
    example: { success: true },
  },
};
