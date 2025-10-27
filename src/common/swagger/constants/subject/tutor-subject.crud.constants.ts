import {
  TUTOR_SUBJECT_ASSIGNED_SUCCESSFULLY,
  TUTOR_SUBJECT_REMOVED_SUCCESSFULLY,
  TUTORS_BY_SUBJECT_RETRIEVED_SUCCESSFULLY,
  SUBJECTS_BY_TUTOR_RETRIEVED_SUCCESSFULLY,
  ALL_TUTOR_SUBJECT_ASSIGNMENTS_RETRIEVED_SUCCESSFULLY,
} from "@message/error.messages";

export const ASSIGN_SUBJECT_TO_TUTOR_API_OPERATION = {
  summary: "Assign subject to tutor",
  description: "Assigns a subject to a tutor-type user",
};

export const ASSIGN_SUBJECT_TO_TUTOR_SUCCESS_RESPONSE = {
  description: TUTOR_SUBJECT_ASSIGNED_SUCCESSFULLY,
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440002",
      tutorId: "550e8400-e29b-41d4-a716-446655440000",
      subjectId: "550e8400-e29b-41d4-a716-446655440001",
      createdAt: "2025-01-15T10:00:00.000Z",
      updatedAt: "2025-01-15T10:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440003",
      updatedBy: "550e8400-e29b-41d4-a716-446655440003",
      tutor: {
        id: "550e8400-e29b-41d4-a716-446655440000",
        email: "tutor@example.com",
        firstName: "John",
        lastName: "Doe",
        type: "tutor",
        status: "active",
        signInCount: 0,
        currentSignInAt: null,
        lastSignInAt: null,
        currentSignInIp: null,
        lastSignInIp: null,
        isDeleted: false,
        createdBy: null,
        updatedBy: null,
        resetToken: null,
        resetTokenExpiry: null,
        createdAt: "2025-01-15T09:00:00.000Z",
        updatedAt: "2025-01-15T09:00:00.000Z",
      },
      subject: {
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "Mathematics",
        isDeleted: false,
        createdAt: "2025-01-15T08:00:00.000Z",
        updatedAt: "2025-01-15T08:00:00.000Z",
        createdBy: "550e8400-e29b-41d4-a716-446655440003",
        updatedBy: null,
      },
    },
  },
};

export const REMOVE_SUBJECT_FROM_TUTOR_API_OPERATION = {
  summary: "Remove subject from tutor",
  description: "Removes a subject assignment from a tutor",
};

export const REMOVE_SUBJECT_FROM_TUTOR_SUCCESS_RESPONSE = {
  description: TUTOR_SUBJECT_REMOVED_SUCCESSFULLY,
  schema: {
    example: { success: true },
  },
};

export const GET_TUTORS_BY_SUBJECT_API_OPERATION = {
  summary: "Get tutors by subject",
  description: "Get all tutors assigned to a specific subject",
};

export const GET_TUTORS_BY_SUBJECT_SUCCESS_RESPONSE = {
  description: TUTORS_BY_SUBJECT_RETRIEVED_SUCCESSFULLY,
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          tutorId: "550e8400-e29b-41d4-a716-446655440000",
          subjectId: "550e8400-e29b-41d4-a716-446655440001",
          createdAt: "2025-01-15T10:00:00.000Z",
          updatedAt: "2025-01-15T10:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440003",
          updatedBy: "550e8400-e29b-41d4-a716-446655440003",
          tutor: {
            id: "550e8400-e29b-41d4-a716-446655440000",
            email: "tutor@example.com",
            firstName: "John",
            lastName: "Doe",
            type: "tutor",
            status: "active",
          },
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440001",
            name: "Mathematics",
          },
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    },
  },
};

export const GET_SUBJECTS_BY_TUTOR_API_OPERATION = {
  summary: "Get subjects by tutor",
  description: "Get all subjects assigned to a specific tutor",
};

export const GET_SUBJECTS_BY_TUTOR_SUCCESS_RESPONSE = {
  description: SUBJECTS_BY_TUTOR_RETRIEVED_SUCCESSFULLY,
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          tutorId: "550e8400-e29b-41d4-a716-446655440000",
          subjectId: "550e8400-e29b-41d4-a716-446655440001",
          createdAt: "2025-01-15T10:00:00.000Z",
          updatedAt: "2025-01-15T10:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440003",
          updatedBy: "550e8400-e29b-41d4-a716-446655440003",
          tutor: {
            id: "550e8400-e29b-41d4-a716-446655440000",
            email: "tutor@example.com",
            firstName: "John",
            lastName: "Doe",
            type: "tutor",
            status: "active",
          },
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440001",
            name: "Mathematics",
          },
        },
        {
          id: "550e8400-e29b-41d4-a716-446655440004",
          tutorId: "550e8400-e29b-41d4-a716-446655440000",
          subjectId: "550e8400-e29b-41d4-a716-446655440005",
          createdAt: "2025-01-15T11:00:00.000Z",
          updatedAt: "2025-01-15T11:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440003",
          updatedBy: "550e8400-e29b-41d4-a716-446655440003",
          tutor: {
            id: "550e8400-e29b-41d4-a716-446655440000",
            email: "tutor@example.com",
            firstName: "John",
            lastName: "Doe",
            type: "tutor",
            status: "active",
          },
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440005",
            name: "Physics",
          },
        },
      ],
      page: 1,
      limit: 10,
      total: 2,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    },
  },
};

export const GET_ALL_TUTOR_SUBJECT_ASSIGNMENTS_API_OPERATION = {
  summary: "Get all tutor-subject assignments",
  description: "Get all tutor-subject assignments with pagination",
};

export const GET_ALL_TUTOR_SUBJECT_ASSIGNMENTS_SUCCESS_RESPONSE = {
  description: ALL_TUTOR_SUBJECT_ASSIGNMENTS_RETRIEVED_SUCCESSFULLY,
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          tutorId: "550e8400-e29b-41d4-a716-446655440000",
          subjectId: "550e8400-e29b-41d4-a716-446655440001",
          createdAt: "2025-01-15T10:00:00.000Z",
          updatedAt: "2025-01-15T10:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440003",
          updatedBy: "550e8400-e29b-41d4-a716-446655440003",
          tutor: {
            id: "550e8400-e29b-41d4-a716-446655440000",
            email: "tutor@example.com",
            firstName: "John",
            lastName: "Doe",
            type: "tutor",
            status: "active",
          },
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440001",
            name: "Mathematics",
          },
        },
        {
          id: "550e8400-e29b-41d4-a716-446655440004",
          tutorId: "550e8400-e29b-41d4-a716-446655440006",
          subjectId: "550e8400-e29b-41d4-a716-446655440005",
          createdAt: "2025-01-15T11:00:00.000Z",
          updatedAt: "2025-01-15T11:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440003",
          updatedBy: "550e8400-e29b-41d4-a716-446655440003",
          tutor: {
            id: "550e8400-e29b-41d4-a716-446655440006",
            email: "tutor2@example.com",
            firstName: "Jane",
            lastName: "Smith",
            type: "tutor",
            status: "active",
          },
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440005",
            name: "Physics",
          },
        },
      ],
      page: 1,
      limit: 10,
      total: 2,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    },
  },
};
