import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsOptional,
  IsUUID,
  IsNotEmpty,
  IsDefined,
  IsDateString,
  IsNumber,
  Min,
  Max,
  MinLength,
  MaxLength,
  Matches,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from "class-validator";
import { Transform } from "class-transformer";
import {
  AssignmentSession,
  SessionStatus,
} from "@assignmentEntities/assignment-session.entity";
import { PaginatedResponseDto } from "@common/dto/pagination.dto";
import {
  calculateClientPayment,
  calculateTutorPayment,
  isNotFutureInPST,
  getCurrentPSTComponents,
} from "@utility/common.utility";
import { parseTimeString } from "@utility/time.utility";
import {
  SESSION_API_PROPERTIES,
  TutorInfo,
  AssignmentInfo,
} from "./shared-session.dto";
// Constants for validation messages
const VALIDATION_MESSAGES = {
  DATE_NOT_FUTURE: "Date cannot be in the future (PST timezone)",
  START_TIME_NOT_FUTURE:
    "Session start time cannot be in the future (PST timezone)",
  END_TIME_NOT_FUTURE:
    "Session end time cannot be in the future (PST timezone). The session must be completed before logging.",
} as const;

// Helper function to create custom validator decorators
function createValidatorDecorator(
  name: string,
  ValidatorClass: new () => ValidatorConstraintInterface,
) {
  return function (validationOptions?: ValidationOptions) {
    return function (object: object, propertyName: string) {
      registerDecorator({
        name,
        target: object.constructor,
        propertyName: propertyName,
        options: validationOptions,
        constraints: [],
        validator: ValidatorClass,
      });
    };
  };
}
// Helper function to check if a date string (YYYY-MM-DD) is today in PST
function isTodayInPST(dateString: string): boolean {
  const currentPST = getCurrentPSTComponents();
  const [inputYear, inputMonth, inputDay] = dateString.split("-").map(Number);

  return (
    inputYear === currentPST.year &&
    inputMonth === currentPST.month &&
    inputDay === currentPST.day
  );
}

/**
 * Helper function to convert Date object or string to YYYY-MM-DD format
 * Returns undefined if the input is null/undefined, otherwise returns a string
 */
function normalizeDateToString(
  date: Date | string | null | undefined,
): string | undefined {
  if (!date) return undefined;
  if (typeof date === "string") {
    // If it's already a string, extract YYYY-MM-DD part
    return date.includes("T") ? date.split("T")[0] : date;
  }
  if (date instanceof Date) {
    // Convert Date to YYYY-MM-DD string
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  return undefined;
}

// Helper function to calculate end date and time from start date, start time, and duration
function calculateEndDateTime(
  date: string,
  startTime: string,
  duration: number,
): { endDate: string; endTime: string } | null {
  const parsedTime = parseTimeString(startTime);
  if (!parsedTime.isValid) {
    return null;
  }

  const { hours: startHours, minutes: startMinutes } = parsedTime;

  // Calculate end time in minutes from start of day (00:00)
  const startTotalMinutes = startHours * 60 + startMinutes;
  const endTotalMinutes = startTotalMinutes + duration;

  // Parse the start date
  const [inputYear, inputMonth, inputDay] = date.split("-").map(Number);

  // Calculate how many days the session spans
  // If endTotalMinutes >= 1440 (24 hours), the session crosses to the next day
  const daysToAdd = Math.floor(endTotalMinutes / (24 * 60));
  const remainingMinutes = endTotalMinutes % (24 * 60);

  // Calculate the end date (handles multi-day sessions)
  const endDateObj = new Date(inputYear, inputMonth - 1, inputDay);
  endDateObj.setDate(endDateObj.getDate() + daysToAdd);
  const endDate = `${endDateObj.getFullYear()}-${String(endDateObj.getMonth() + 1).padStart(2, "0")}-${String(endDateObj.getDate()).padStart(2, "0")}`;

  // Calculate end time on the end date
  const endHours = Math.floor(remainingMinutes / 60);
  const endMinutes = remainingMinutes % 60;
  const endTimeString = `${String(endHours).padStart(2, "0")}:${String(endMinutes).padStart(2, "0")}`;

  return { endDate, endTime: endTimeString };
}

/**
 * Helper function to get normalized date string from DTO object
 */
function getNormalizedDateFromDto(
  object: CreateAssignmentSessionDto | UpdateAssignmentSessionDto,
): string | undefined {
  const date = object.date;
  if (!date) return undefined;
  return normalizeDateToString(date);
}

/**
 * Helper function to check if validation should be skipped for past dates
 */
function shouldSkipTimeValidation(dateString: string | undefined): boolean {
  if (!dateString) return true;
  return !isTodayInPST(dateString);
}

// Custom validator for date not in the future (validated against PST timezone)
@ValidatorConstraint({ name: "isNotFutureDate", async: false })
export class IsNotFutureDateConstraint implements ValidatorConstraintInterface {
  validate(dateValue: string): boolean {
    if (!dateValue) return true; // Let @IsNotEmpty handle empty values

    // Validate against PST timezone
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const result: boolean = isNotFutureInPST(dateValue, "00:00");
    return result;
  }

  defaultMessage(): string {
    return VALIDATION_MESSAGES.DATE_NOT_FUTURE;
  }
}

// Custom decorator for date not in the future
export const IsNotFutureDate = createValidatorDecorator(
  "isNotFutureDate",
  IsNotFutureDateConstraint,
);

// Custom validator for startTime not in the future (considers both date and time, validated against PST timezone)
// Only validates when the date is today - past dates don't need time validation
@ValidatorConstraint({ name: "isNotFutureDateTime", async: false })
export class IsNotFutureDateTimeConstraint implements ValidatorConstraintInterface {
  validate(startTime: string, args: ValidationArguments): boolean {
    if (!startTime) return true; // Let @IsNotEmpty handle empty values

    const object = args.object as
      | CreateAssignmentSessionDto
      | UpdateAssignmentSessionDto;

    const dateString = getNormalizedDateFromDto(object);
    if (shouldSkipTimeValidation(dateString)) {
      return true; // Date is in the past or not provided, skip time validation
    }

    const parsedTime = parseTimeString(startTime);
    if (!parsedTime.isValid) return false;

    // Validate against PST timezone (only for today's date)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const result: boolean = isNotFutureInPST(dateString, startTime);
    return result;
  }

  defaultMessage(): string {
    return VALIDATION_MESSAGES.START_TIME_NOT_FUTURE;
  }
}

// Custom decorator for startTime not in the future
export const IsNotFutureDateTime = createValidatorDecorator(
  "isNotFutureDateTime",
  IsNotFutureDateTimeConstraint,
);

// Custom validator for session end time not in the future (considers date, startTime, and duration, validated against PST timezone)
// Only validates when the date is today - past dates don't need time validation
@ValidatorConstraint({ name: "isNotFutureEndTime", async: false })
export class IsNotFutureEndTimeConstraint implements ValidatorConstraintInterface {
  validate(duration: number, args: ValidationArguments): boolean {
    if (!duration) return true; // Let @IsNotEmpty handle empty values

    const object = args.object as
      | CreateAssignmentSessionDto
      | UpdateAssignmentSessionDto;
    const startTime = object.startTime;

    if (!startTime) return true; // If startTime is not provided, skip this validation

    const dateString = getNormalizedDateFromDto(object);
    if (shouldSkipTimeValidation(dateString)) {
      return true; // Date is in the past or not provided, skip time validation
    }

    const endDateTime = calculateEndDateTime(dateString, startTime, duration);
    if (!endDateTime) return false;

    // Validate that the end date and time are not in the future (PST timezone)
    // This ensures that even if the session crosses to the next day, that day must also be today or in the past
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call
    return isNotFutureInPST(endDateTime.endDate, endDateTime.endTime);
  }

  defaultMessage(): string {
    return VALIDATION_MESSAGES.END_TIME_NOT_FUTURE;
  }
}

// Custom decorator for session end time not in the future
export const IsNotFutureEndTime = createValidatorDecorator(
  "isNotFutureEndTime",
  IsNotFutureEndTimeConstraint,
);

// Common validation patterns to reduce duplication
const DATE_VALIDATION = {
  dateString: {
    message: "Date must be a valid date in YYYY-MM-DD format",
  },
  notFuture: {
    message: VALIDATION_MESSAGES.DATE_NOT_FUTURE,
  },
} as const;

const START_TIME_VALIDATION = {
  format: {
    message: "Start time must be in HH:MM format (e.g., 9:30, 10:00, or 14:30)",
  },
  notFuture: {
    message: VALIDATION_MESSAGES.START_TIME_NOT_FUTURE,
  },
  regex: /^([0-1]?\d|2[0-3]):[0-5]\d$/,
} as const;

const DURATION_VALIDATION = {
  min: {
    message: "Duration must be at least 1 minute",
  },
  max: {
    message: "Duration cannot exceed 480 minutes (8 hours)",
  },
  notFuture: {
    message: VALIDATION_MESSAGES.END_TIME_NOT_FUTURE,
  },
} as const;

const NOTES_VALIDATION = {
  minLength: {
    message: "Notes must be at least 0 character when provided",
  },
  maxLength: {
    message: "Notes must not exceed 100,000 characters",
  },
} as const;

export class CreateAssignmentSessionDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440001",
    description: "ID of the assignment (required)",
  })
  @IsDefined({ message: "Assignment ID is required" })
  @IsNotEmpty({ message: "Assignment ID is required" })
  @IsUUID("4", { message: "Assignment ID must be a valid UUID" })
  assignmentId: string;

  @ApiProperty({
    example: "2024-09-22",
    description:
      "Date of the session (YYYY-MM-DD). Cannot be in the future (PST timezone).",
  })
  @IsDefined({ message: "Date is required" })
  @IsNotEmpty({ message: "Date is required" })
  @IsDateString({}, DATE_VALIDATION.dateString)
  @IsNotFutureDate(DATE_VALIDATION.notFuture)
  date: string;

  @ApiProperty({
    example: "10:00",
    description:
      "Start time of the session (HH:MM format). Cannot be in the future if the session date is today (PST timezone). Past dates don't require time validation.",
  })
  @IsDefined({ message: "Start time is required" })
  @IsNotEmpty({ message: "Start time is required" })
  @IsString({ message: "Start time must be a string" })
  @Matches(START_TIME_VALIDATION.regex, START_TIME_VALIDATION.format)
  @IsNotFutureDateTime(START_TIME_VALIDATION.notFuture)
  startTime: string;

  @ApiProperty({
    example: 60,
    description:
      "Duration of the session in minutes (1-480 minutes). Session end time cannot be in the future if the session date is today (PST timezone). Past dates don't require time validation.",
  })
  @IsDefined({ message: "Duration is required" })
  @IsNotEmpty({ message: "Duration is required" })
  @IsNumber({}, { message: "Duration must be a valid number" })
  @Min(1, DURATION_VALIDATION.min)
  @Max(480, DURATION_VALIDATION.max)
  @IsNotFutureEndTime(DURATION_VALIDATION.notFuture)
  duration: number;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Notes about the session",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MinLength(0, NOTES_VALIDATION.minLength)
  @MaxLength(100000, NOTES_VALIDATION.maxLength)
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;
}

export class UpdateAssignmentSessionDto {
  @ApiProperty({
    example: "2024-09-22",
    description:
      "Date of the session (YYYY-MM-DD). Cannot be in the future (PST timezone).",
    required: false,
  })
  @IsOptional()
  @IsDateString({}, DATE_VALIDATION.dateString)
  @IsNotFutureDate(DATE_VALIDATION.notFuture)
  date?: string;

  @ApiProperty({
    example: "10:00",
    description:
      "Start time of the session (HH:MM format). Cannot be in the future if the session date is today (PST timezone). Past dates don't require time validation.",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Start time must be a string" })
  @Matches(START_TIME_VALIDATION.regex, START_TIME_VALIDATION.format)
  @IsNotFutureDateTime(START_TIME_VALIDATION.notFuture)
  startTime?: string;

  @ApiProperty({
    example: 60,
    description:
      "Duration of the session in minutes. Session end time cannot be in the future if the session date is today (PST timezone). Past dates don't require time validation.",
    required: false,
  })
  @IsOptional()
  @IsNumber({}, { message: "Duration must be a valid number" })
  @Min(1, DURATION_VALIDATION.min)
  @IsNotFutureEndTime(DURATION_VALIDATION.notFuture)
  duration?: number;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Notes about the session",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MinLength(0, NOTES_VALIDATION.minLength)
  @MaxLength(100000, NOTES_VALIDATION.maxLength)
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;
}

export class AssignmentSessionResponseDto {
  @ApiProperty({
    example: "OPTIONAL",
    description: "Unique identifier of the assignment session",
  })
  id: string;

  @ApiProperty({
    example: 1,
    description: "Auto-incremental tracking number",
    required: false,
  })
  pId?: number;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440001",
    description: "ID of the assignment",
  })
  assignmentId: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440003",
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
    description: "Current status of the session",
  })
  status: SessionStatus;

  @ApiProperty(SESSION_API_PROPERTIES.notes)
  notes?: string;

  @ApiProperty(SESSION_API_PROPERTIES.isDeleted)
  isDeleted: boolean;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Date when the session was created",
  })
  createdAt: Date;

  @ApiProperty({
    example: "2025-09-22T11:00:00.000Z",
    description: "Date when the session was last updated",
  })
  updatedAt: Date;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440001",
    description: "ID of the user who created the session",
  })
  createdBy: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "ID of the user who last updated the session",
    required: false,
  })
  updatedBy?: string;

  @ApiProperty({
    description: "Assignment details",
    required: false,
  })
  assignment?: AssignmentInfo;

  @ApiProperty(SESSION_API_PROPERTIES.tutor)
  tutor?: TutorInfo;
}

/**
 * Helper function to calculate payment based on duration and rate
 */
function calculatePayment(
  duration: number | undefined,
  rate: number | null | undefined,
  calculator: (duration: number, rate: number) => number,
): number | undefined {
  if (duration && rate !== null && rate !== undefined) {
    return calculator(duration, Number(rate));
  }
  return undefined;
}

// Mapping function to convert AssignmentSession entity to AssignmentSessionResponseDto
export const mapAssignmentSessionToResponseDto = (
  session: AssignmentSession,
): AssignmentSessionResponseDto => {
  // Calculate client payment and tutor payment dynamically based on duration and rates
  const clientPayment = calculatePayment(
    session.duration,
    session.assignment?.clientRate,
    calculateClientPayment,
  );

  const tutorPayment = calculatePayment(
    session.duration,
    session.assignment?.tutorRate,
    calculateTutorPayment,
  );

  return {
    id: session.id,
    pId: session.pId,
    assignmentId: session.assignmentId,
    tutorId: session.tutorId,
    date: normalizeDateToString(session.date),
    startTime: session.startTime,
    endTime: session.endTime,
    duration: session.duration,
    clientPayment,
    tutorPayment,
    status: session.status,
    notes: session.notes,
    isDeleted: session.isDeleted,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    createdBy: session.createdBy,
    // updatedBy: session.updatedBy,
    assignment: session.assignment
      ? ({
          id: session.assignment.id,
          pId: session.assignment.pId,
          title: session.assignment.title,
          // description: session.assignment.description,
          // status: session.assignment.status,
        } as AssignmentInfo)
      : undefined,
    tutor: session.tutor
      ? ({
          id: session.tutor.id,
          firstName: session.tutor.firstName,
          lastName: session.tutor.lastName,
          // email: session.tutor.email,
        } as TutorInfo)
      : undefined,
  };
};

// Mapping function for paginated assignment session responses
export const mapPaginatedAssignmentSessionsToResponseDto = (paginatedData: {
  data: AssignmentSession[];
  total: number;
  page: number;
  limit: number;
}): PaginatedResponseDto<AssignmentSessionResponseDto> => {
  return {
    data: paginatedData.data.map(mapAssignmentSessionToResponseDto),
    total: paginatedData.total,
    page: paginatedData.page,
    limit: paginatedData.limit,
    totalPages: Math.ceil(paginatedData.total / paginatedData.limit),
    hasNext:
      paginatedData.page < Math.ceil(paginatedData.total / paginatedData.limit),
    hasPrev: paginatedData.page > 1,
  };
};
