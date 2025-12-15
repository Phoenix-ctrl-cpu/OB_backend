import { SessionStatus } from "@assignmentEntities/assignment-session.entity";

// Shared types for session DTOs
export interface TutorInfo {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface AssignmentInfo {
  id: string;
  pId?: number;
  title: string;
  description: string;
  status: string;
}

// Shared ApiProperty decorator configurations
export const SESSION_API_PROPERTIES = {
  date: {
    example: "2024-09-22",
    description: "Date of the session (YYYY-MM-DD)",
    required: false,
  },
  startTime: {
    example: "10:00",
    description: "Start time of the session (HH:MM format)",
    required: false,
  },
  endTime: {
    example: "11:00",
    description: "End time of the session (HH:MM format)",
    required: false,
  },
  duration: {
    example: 60,
    description: "Duration of the session in minutes",
    required: false,
  },
  clientPayment: {
    example: 75,
    description: "Calculated client payment based on duration and client rate",
    required: false,
  },
  tutorPayment: {
    example: 50,
    description: "Calculated tutor payment based on duration and tutor rate",
    required: false,
  },
  status: {
    example: SessionStatus.COMPLETED,
    enum: SessionStatus,
    description: "Status of the session",
  },
  notes: {
    example: "Session completed successfully",
    description: "Notes about the session",
    required: false,
  },
  isDeleted: {
    example: false,
    description: "Whether the session is deleted",
  },
  tutor: {
    description: "Tutor details",
    required: false,
  },
} as const;

// Helper function to safely convert null/undefined to undefined for number fields
export function toNumberOrUndefined(
  value: number | null | undefined,
): number | undefined {
  return value == null ? undefined : Number(value);
}
