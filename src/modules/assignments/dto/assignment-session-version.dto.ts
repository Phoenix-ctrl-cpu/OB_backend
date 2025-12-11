import { ApiProperty } from "@nestjs/swagger";
import * as yaml from "yaml";
import { SessionStatus } from "@assignmentEntities/assignment-session.entity";
import { Version } from "@common/entities/version.entity";
import { calculateDurationFromTimes } from "@utility/time.utility";
import {
  SESSION_API_PROPERTIES,
  TutorInfo,
  toNumberOrUndefined,
} from "./shared-session.dto";

export enum SessionVersionEvent {
  UPDATE = "update",
  DESTROY = "destroy",
}

export class AssignmentSessionVersionResponseDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440001",
    description: "Unique identifier of the version record",
  })
  id: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440002",
    description: "ID of the assignment session this version belongs to",
  })
  sessionId: string;

  @ApiProperty({
    example: SessionVersionEvent.UPDATE,
    enum: SessionVersionEvent,
    description: "Type of event that created this version (update or destroy)",
  })
  event: SessionVersionEvent;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440003",
    description: "ID of the assignment",
  })
  assignmentId: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440004",
    description: "ID of the tutor",
  })
  tutorId: string;

  @ApiProperty(SESSION_API_PROPERTIES.date)
  date?: string;

  @ApiProperty(SESSION_API_PROPERTIES.startTime)
  startTime?: string;

  @ApiProperty(SESSION_API_PROPERTIES.endTime)
  endTime?: string;

  @ApiProperty(SESSION_API_PROPERTIES.duration)
  duration?: number;

  @ApiProperty(SESSION_API_PROPERTIES.clientPayment)
  clientPayment?: number;

  @ApiProperty(SESSION_API_PROPERTIES.tutorPayment)
  tutorPayment?: number;

  @ApiProperty({
    ...SESSION_API_PROPERTIES.status,
    description: "Status of the session at this version",
  })
  status: SessionStatus;

  @ApiProperty(SESSION_API_PROPERTIES.notes)
  notes?: string;

  @ApiProperty({
    ...SESSION_API_PROPERTIES.isDeleted,
    description: "Whether the session was deleted at this version",
  })
  isDeleted: boolean;

  @ApiProperty({
    example: "2024-09-22T10:00:00.000Z",
    description: "When this version was created",
  })
  versionCreatedAt: Date;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440005",
    description:
      "ID of the user who created this version (who made the update)",
  })
  versionCreatedBy: string;

  @ApiProperty(SESSION_API_PROPERTIES.tutor)
  tutor?: TutorInfo;

  @ApiProperty({
    description: "User who created this version",
    required: false,
  })
  versionCreatedByUser?: TutorInfo;
}

// Interface for the session data stored in the version object
interface SessionVersionData {
  sessionId: string;
  assignmentId: string;
  tutorId: string;
  date?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  duration?: number | null;
  clientPayment?: number | null;
  tutorPayment?: number | null;
  status: SessionStatus;
  notes?: string | null;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string | null;
  updatedBy?: string | null;
}

// Mapping function to convert Version entity to ResponseDto
export const mapSessionVersionToResponseDto = (
  version: Version,
): AssignmentSessionVersionResponseDto => {
  let sessionData: SessionVersionData | Record<string, unknown> = {};
  // Parse raw YAML document if it exists
  const rawData = (version.object as { raw?: string }).raw;
  if (rawData) {
    const sessionDataRow: unknown = yaml.parse(rawData);
    sessionData = sessionDataRow as SessionVersionData;
  } else {
    sessionData = version.object as SessionVersionData;
  }

  // Extract time values, handling both camelCase and snake_case field names
  const startTimeValue =
    sessionData.startTime || (sessionData["start_time"] as string);
  const endTimeValue =
    sessionData.endTime || (sessionData["end_time"] as string);

  // Calculate duration from startTime and endTime if not already present
  const calculatedDuration =
    sessionData.duration ??
    calculateDurationFromTimes(startTimeValue, endTimeValue);

  return {
    id: version.id,
    sessionId: sessionData.sessionId || (sessionData["id"] as string),
    event: version.event as SessionVersionEvent,
    assignmentId:
      sessionData.assignmentId || (sessionData["assignment_id"] as string),
    tutorId: sessionData.tutorId || (sessionData["tutor_id"] as string),
    date: sessionData.date,
    startTime: startTimeValue,
    endTime: endTimeValue,
    duration: calculatedDuration,
    clientPayment: toNumberOrUndefined(sessionData.clientPayment),
    tutorPayment: toNumberOrUndefined(sessionData.tutorPayment),
    status: sessionData.status,
    notes: sessionData.notes,
    isDeleted: sessionData.isDeleted,
    versionCreatedAt: version.createdAt,
    versionCreatedBy: version.createdBy,
  };
};

export class SessionVersionHistoryResponseDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440001",
    description: "ID of the assignment session",
  })
  sessionId: string;

  @ApiProperty({
    example: 5,
    description: "Total number of versions",
  })
  totalVersions: number;

  @ApiProperty({
    type: [AssignmentSessionVersionResponseDto],
    description:
      "List of all versions, ordered by creation time (newest first)",
  })
  versions: AssignmentSessionVersionResponseDto[];
}
