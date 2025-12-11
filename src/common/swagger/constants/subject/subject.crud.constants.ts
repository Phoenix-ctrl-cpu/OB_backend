export const CREATE_SUBJECT_API_OPERATION = {
  summary: "Create a new subject",
  description: "Creates a new subject in the system.",
};

export const CREATE_SUBJECT_SUCCESS_RESPONSE = {
  description: "Subject created successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      name: "Mathematics",
      isDeleted: false,
      createdAt: "2025-09-05T10:00:00.000Z",
      updatedAt: "2025-09-05T10:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: null,
    },
  },
};

export const UPDATE_SUBJECT_API_OPERATION = {
  summary: "Update an existing subject",
  description: "Updates subject details by ID.",
};

export const UPDATE_SUBJECT_SUCCESS_RESPONSE = {
  description: "Subject updated successfully",
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      name: "Advanced Mathematics",
      isDeleted: false,
      createdAt: "2025-09-05T10:00:00.000Z",
      updatedAt: "2025-09-05T11:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440001",
      updatedBy: "550e8400-e29b-41d4-a716-446655440001",
    },
  },
};

export const DELETE_SUBJECT_API_OPERATION = {
  summary: "Delete a subject",
  description:
    "Hard deletes a subject if it is not in use. Returns an error if the subject is assigned to any tutors, students, or assignments.",
};

export const DELETE_SUBJECT_SUCCESS_RESPONSE = {
  description: "Subject deleted successfully",
  schema: {
    example: { success: true },
  },
};

export const GET_ALL_SUBJECTS_API_OPERATION = {
  summary: "Get all subjects with pagination and search",
  description:
    "Returns a paginated list of subjects with optional search functionality.",
};

export const GET_ALL_SUBJECTS_SUCCESS_RESPONSE = {
  description: "Paginated list of subjects",
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440000",
          name: "Mathematics",
          isDeleted: false,
          createdAt: "2025-09-05T10:00:00.000Z",
          updatedAt: "2025-09-05T10:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440001",
          updatedBy: null,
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

export const GET_SUBJECT_BY_ID_API_OPERATION = {
  summary: "Get subject by ID",
  description: "Returns a subject by its ID.",
};

export const GET_SUBJECT_BY_ID_SUCCESS_RESPONSE = {
  description: "Subject details",
  schema: { $ref: "#/components/schemas/CreateSubjectDto" },
};
