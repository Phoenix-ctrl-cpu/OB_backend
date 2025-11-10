import {
  STUDENT_SUBJECT_ASSIGNED_SUCCESSFULLY,
  STUDENT_SUBJECT_REMOVED_SUCCESSFULLY,
  STUDENTS_BY_SUBJECT_RETRIEVED_SUCCESSFULLY,
  SUBJECTS_BY_STUDENT_RETRIEVED_SUCCESSFULLY,
  ALL_STUDENT_SUBJECT_ASSIGNMENTS_RETRIEVED_SUCCESSFULLY,
} from "@message/error.messages";

export const ASSIGN_SUBJECT_TO_STUDENT_API_OPERATION = {
  summary: "Assign subject to student",
  description: "Assigns a subject to a student",
};

export const ASSIGN_SUBJECT_TO_STUDENT_SUCCESS_RESPONSE = {
  description: STUDENT_SUBJECT_ASSIGNED_SUCCESSFULLY,
  schema: {
    example: {
      id: "550e8400-e29b-41d4-a716-446655440002",
      studentId: "550e8400-e29b-41d4-a716-446655440000",
      subjectId: "550e8400-e29b-41d4-a716-446655440001",
      createdAt: "2025-01-15T10:00:00.000Z",
      updatedAt: "2025-01-15T10:00:00.000Z",
      createdBy: "550e8400-e29b-41d4-a716-446655440003",
      updatedBy: "550e8400-e29b-41d4-a716-446655440003",
      student: {
        id: "550e8400-e29b-41d4-a716-446655440000",
        firstName: "Jane",
        lastName: "Smith",
        email: "jane.smith@example.com",
      },
      subject: {
        id: "550e8400-e29b-41d4-a716-446655440001",
        name: "Mathematics",
      },
    },
  },
};

export const REMOVE_SUBJECT_FROM_STUDENT_API_OPERATION = {
  summary: "Remove subject from student",
  description: "Removes a subject assignment from a student",
};

export const REMOVE_SUBJECT_FROM_STUDENT_SUCCESS_RESPONSE = {
  description: STUDENT_SUBJECT_REMOVED_SUCCESSFULLY,
  schema: {
    example: {
      success: true,
      message: "Subject removed from student successfully",
    },
  },
};

export const GET_STUDENTS_BY_SUBJECT_API_OPERATION = {
  summary: "Get students by subject",
  description: "Retrieves all students assigned to a specific subject",
};

export const GET_STUDENTS_BY_SUBJECT_SUCCESS_RESPONSE = {
  description: STUDENTS_BY_SUBJECT_RETRIEVED_SUCCESSFULLY,
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          studentId: "550e8400-e29b-41d4-a716-446655440000",
          subjectId: "550e8400-e29b-41d4-a716-446655440001",
          createdAt: "2025-01-15T10:00:00.000Z",
          updatedAt: "2025-01-15T10:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440003",
          updatedBy: "550e8400-e29b-41d4-a716-446655440003",
          student: {
            id: "550e8400-e29b-41d4-a716-446655440000",
            firstName: "Jane",
            lastName: "Smith",
            email: "jane.smith@example.com",
          },
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440001",
            name: "Mathematics",
          },
        },
      ],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    },
  },
};

export const GET_SUBJECTS_BY_STUDENT_API_OPERATION = {
  summary: "Get subjects by student",
  description: "Retrieves all subjects assigned to a specific student",
};

export const GET_SUBJECTS_BY_STUDENT_SUCCESS_RESPONSE = {
  description: SUBJECTS_BY_STUDENT_RETRIEVED_SUCCESSFULLY,
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          studentId: "550e8400-e29b-41d4-a716-446655440000",
          subjectId: "550e8400-e29b-41d4-a716-446655440001",
          createdAt: "2025-01-15T10:00:00.000Z",
          updatedAt: "2025-01-15T10:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440003",
          updatedBy: "550e8400-e29b-41d4-a716-446655440003",
          student: {
            id: "550e8400-e29b-41d4-a716-446655440000",
            firstName: "Jane",
            lastName: "Smith",
            email: "jane.smith@example.com",
          },
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440001",
            name: "Mathematics",
          },
        },
      ],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    },
  },
};

export const GET_ALL_STUDENT_SUBJECT_ASSIGNMENTS_API_OPERATION = {
  summary: "Get all student-subject assignments",
  description: "Retrieves all student-subject assignment relationships",
};

export const GET_ALL_STUDENT_SUBJECT_ASSIGNMENTS_SUCCESS_RESPONSE = {
  description: ALL_STUDENT_SUBJECT_ASSIGNMENTS_RETRIEVED_SUCCESSFULLY,
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          studentId: "550e8400-e29b-41d4-a716-446655440000",
          subjectId: "550e8400-e29b-41d4-a716-446655440001",
          createdAt: "2025-01-15T10:00:00.000Z",
          updatedAt: "2025-01-15T10:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440003",
          updatedBy: "550e8400-e29b-41d4-a716-446655440003",
          student: {
            id: "550e8400-e29b-41d4-a716-446655440000",
            firstName: "Jane",
            lastName: "Smith",
            email: "jane.smith@example.com",
          },
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440001",
            name: "Mathematics",
          },
        },
      ],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    },
  },
};

export const UPDATE_STUDENT_SUBJECTS_API_OPERATION = {
  summary: "Update student subjects",
  description:
    "Replaces all subject assignments for a student with the provided subject IDs. Removes all existing assignments and creates new ones.",
};

export const UPDATE_STUDENT_SUBJECTS_SUCCESS_RESPONSE = {
  description: "Student subjects updated successfully",
  schema: {
    example: {
      data: [
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          studentId: "550e8400-e29b-41d4-a716-446655440000",
          subjectId: "550e8400-e29b-41d4-a716-446655440001",
          createdAt: "2025-01-15T10:00:00.000Z",
          updatedAt: "2025-01-15T10:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440003",
          updatedBy: "550e8400-e29b-41d4-a716-446655440003",
          student: {
            id: "550e8400-e29b-41d4-a716-446655440000",
            firstName: "Jane",
            lastName: "Smith",
            email: "jane.smith@example.com",
          },
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440001",
            name: "Mathematics",
          },
        },
        {
          id: "550e8400-e29b-41d4-a716-446655440003",
          studentId: "550e8400-e29b-41d4-a716-446655440000",
          subjectId: "550e8400-e29b-41d4-a716-446655440004",
          createdAt: "2025-01-15T10:00:00.000Z",
          updatedAt: "2025-01-15T10:00:00.000Z",
          createdBy: "550e8400-e29b-41d4-a716-446655440003",
          updatedBy: "550e8400-e29b-41d4-a716-446655440003",
          student: {
            id: "550e8400-e29b-41d4-a716-446655440000",
            firstName: "Jane",
            lastName: "Smith",
            email: "jane.smith@example.com",
          },
          subject: {
            id: "550e8400-e29b-41d4-a716-446655440004",
            name: "Physics",
          },
        },
      ],
      total: 2,
      page: 1,
      limit: 2,
      totalPages: 1,
    },
  },
};
