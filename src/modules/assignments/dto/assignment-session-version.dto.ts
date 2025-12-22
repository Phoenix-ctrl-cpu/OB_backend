import { ApiProperty } from "@nestjs/swagger";
import * as yaml from "yaml";
import { SessionStatus } from "@assignmentEntities/assignment-session.entity";
import { Version } from "@common/entities/version.entity";
import {
  calculateDurationFromTimes,
  normalizeTimeString,
} from "@utility/time.utility";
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

/**
 * Helper function to extract field with multiple fallback keys
 * Tries keys in order until one is found
 */
function extractFieldWithFallbacks<T>(
  data: Record<string, unknown>,
  ...keys: string[]
): T | undefined {
  for (const key of keys) {
    const value = data[key] as T | undefined;
    if (value !== undefined && value !== null) {
      return value;
    }
  }
  return undefined;
}

/**
 * Generic helper to extract and convert values with fallback keys
 */
function extractAndConvert<T>(
  data: Record<string, unknown>,
  converter: (value: unknown) => T | undefined,
  ...keys: string[]
): T | undefined {
  for (const key of keys) {
    const value = data[key];
    if (value !== undefined && value !== null) {
      return converter(value);
    }
  }
  return undefined;
}

/**
 * Helper function to extract time string from Ruby time object properties
 */
function extractTimeFromRubyObject(
  timeObj: Record<string, unknown>,
): string | undefined {
  // Check for delegate_dc_obj property (Ruby time objects)
  if (timeObj.delegate_dc_obj !== undefined) {
    return String(timeObj.delegate_dc_obj);
  }

  // Check for common time object properties
  if (timeObj.value !== undefined) {
    return String(timeObj.value);
  }

  return undefined;
}

/**
 * Helper function to check if a string value is meaningful (not a default object representation)
 */
function isMeaningfulStringValue(stringValue: string): boolean {
  return (
    stringValue !== "[object Object]" &&
    stringValue !== "null" &&
    stringValue !== "undefined"
  );
}

/**
 * Helper function to convert an object value to a time string
 */
function convertObjectToTimeString(value: object): string | undefined {
  const timeObj = value as Record<string, unknown>;

  // Try to extract from Ruby time object properties
  const rubyTimeString = extractTimeFromRubyObject(timeObj);
  if (rubyTimeString !== undefined) {
    return rubyTimeString;
  }

  // Try meaningful string conversion
  const stringValue = String(value);
  if (isMeaningfulStringValue(stringValue)) {
    return stringValue;
  }

  return undefined;
}

/**
 * Helper function to convert a single value to time string
 */
function convertValueToTimeString(value: unknown): string | undefined {
  // If it's already a string, return it
  if (typeof value === "string") {
    return value;
  }

  // If it's an object (like Ruby time object), try to convert it
  if (typeof value === "object") {
    const result = convertObjectToTimeString(value);
    if (result !== undefined) {
      return result;
    }
  }

  // Last resort: convert to string
  return String(value);
}

/**
 * Helper function to safely convert Ruby time objects or any value to string
 * Handles Ruby ActiveRecord::Type::Time::Value objects from YAML
 */
function safelyExtractTimeString(
  data: Record<string, unknown>,
  ...keys: string[]
): string | undefined {
  return extractAndConvert(data, convertValueToTimeString, ...keys);
}

/**
 * Helper function to safely parse a string to number
 */
function parseStringToNumber(value: string): number | undefined {
  const parsed = Number.parseFloat(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

/**
 * Helper function to extract number from Ruby BigDecimal format
 * Format example: "18:0.45e2" or "18:0.0"
 */
function extractFromBigDecimalFormat(stringValue: string): number | undefined {
  const regex = /\d+:([\d.e+-]+)/i;
  const match = regex.exec(stringValue);
  if (match) {
    return parseStringToNumber(match[1]);
  }
  return undefined;
}

/**
 * Helper function to extract number from Ruby BigDecimal object value property
 */
function extractFromBigDecimalValueProperty(
  numObj: Record<string, unknown>,
): number | undefined {
  if (numObj.value === undefined) {
    return undefined;
  }

  const value = numObj.value;

  // If it's already a number, return it
  if (typeof value === "number") {
    return value;
  }

  // If it's a string, parse it
  if (typeof value === "string") {
    return parseStringToNumber(value);
  }

  // If it's an object, try to extract meaningful string representation
  if (typeof value === "object" && value !== null) {
    const stringValue = String(value);
    // Only parse if it's not the default object stringification
    if (stringValue !== "[object Object]") {
      return parseStringToNumber(stringValue);
    }
  }

  return undefined;
}

/**
 * Helper function to parse object's string representation to number
 */
function parseObjectStringRepresentation(
  stringValue: string,
): number | undefined {
  // Try BigDecimal format first
  const bigDecimalResult = extractFromBigDecimalFormat(stringValue);
  if (bigDecimalResult !== undefined) {
    return bigDecimalResult;
  }

  // Try direct parsing
  return parseStringToNumber(stringValue);
}

/**
 * Helper function to convert an object value to a number
 */
function convertObjectToNumber(value: object): number | undefined {
  const numObj = value as Record<string, unknown>;

  // Try to extract from value property (Ruby BigDecimal objects)
  const valuePropertyResult = extractFromBigDecimalValueProperty(numObj);
  if (valuePropertyResult !== undefined) {
    return valuePropertyResult;
  }

  // Try to convert the whole object to string then parse
  const stringValue = String(value);
  if (stringValue !== "[object Object]") {
    return parseObjectStringRepresentation(stringValue);
  }

  return undefined;
}

/**
 * Helper function to convert a single value to number
 */
function convertValueToNumber(value: unknown): number | undefined {
  // If it's already a number, return it
  if (typeof value === "number") {
    return value;
  }

  // If it's a string that can be parsed as number
  if (typeof value === "string") {
    return parseStringToNumber(value);
  }

  // If it's an object (like Ruby BigDecimal), try to extract numeric value
  if (typeof value === "object") {
    return convertObjectToNumber(value);
  }

  return undefined;
}

/**
 * Helper function to safely convert Ruby BigDecimal objects or any value to number
 * Handles Ruby BigDecimal objects from YAML (e.g., !ruby/object:BigDecimal 18:0.45e2)
 */
function safelyExtractNumber(
  data: Record<string, unknown>,
  ...keys: string[]
): number | undefined {
  return extractAndConvert(data, convertValueToNumber, ...keys);
}

// Mapping function to convert Version entity to ResponseDto
export const mapSessionVersionToResponseDto = (
  version: Version,
): AssignmentSessionVersionResponseDto => {
  let sessionData: Record<string, unknown> = {};
  // Parse raw YAML document if it exists
  const rawData = (version.object as { raw?: string }).raw;
  if (rawData) {
    const sessionDataRow: unknown = yaml.parse(rawData);
    sessionData = sessionDataRow as Record<string, unknown>;
  } else {
    sessionData = version.object as Record<string, unknown>;
  }

  // Extract time values safely, handling Ruby time objects from YAML
  const startTimeValue = safelyExtractTimeString(
    sessionData,
    "startTime",
    "start_time",
  );
  const endTimeValue = safelyExtractTimeString(
    sessionData,
    "endTime",
    "end_time",
  );

  // Normalize time values to HH:MM:SS format
  const normalizedStartTime = normalizeTimeString(startTimeValue);
  const normalizedEndTime = normalizeTimeString(endTimeValue);

  // Calculate duration from startTime and endTime if not already present
  const calculatedDuration =
    (sessionData.duration as number | null | undefined) ??
    calculateDurationFromTimes(startTimeValue, endTimeValue);

  // Extract payment values safely, handling Ruby BigDecimal objects from YAML
  const clientPayment = safelyExtractNumber(
    sessionData,
    "clientPayment",
    "client_payment",
    "clientHourlyRate",
    "client_hourly_rate",
  );
  const tutorPayment = safelyExtractNumber(
    sessionData,
    "tutorPayment",
    "tutor_payment",
    "tutorHourlyRate",
    "tutor_hourly_rate",
  );

  return {
    id: version.id,
    sessionId: extractFieldWithFallbacks<string>(
      sessionData,
      "sessionId",
      "id",
    ),
    event: version.event as SessionVersionEvent,
    assignmentId: extractFieldWithFallbacks<string>(
      sessionData,
      "assignmentId",
      "assignment_id",
    ),
    tutorId: extractFieldWithFallbacks<string>(
      sessionData,
      "tutorId",
      "tutor_id",
    ),
    date: sessionData.date as string | undefined,
    startTime: normalizedStartTime,
    endTime: normalizedEndTime,
    duration: calculatedDuration,
    clientPayment: toNumberOrUndefined(clientPayment),
    tutorPayment: toNumberOrUndefined(tutorPayment),
    status: sessionData.status as SessionStatus,
    notes: sessionData.notes as string | undefined,
    isDeleted: sessionData.isDeleted as boolean,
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
