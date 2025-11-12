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
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  registerDecorator,
  ValidationOptions,
} from "class-validator";
import { Transform } from "class-transformer";
import {
  AssignmentSession,
  SessionStatus,
} from "@assignmentEntities/assignment-session.entity";
import { PaginatedResponseDto } from "@common/dto/pagination.dto";

// Custom validator for date not in the past
@ValidatorConstraint({ name: "isNotPastDate", async: false })
export class IsNotPastDateConstraint implements ValidatorConstraintInterface {
  validate(dateValue: string): boolean {
    if (!dateValue) return true; // Let @IsNotEmpty handle empty values

    const sessionDate = new Date(dateValue + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return sessionDate.getTime() >= today.getTime();
  }

  defaultMessage(): string {
    return "Date cannot be in the past";
  }
}

// Custom decorator for date not in the past
export function IsNotPastDate(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: "isNotPastDate",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsNotPastDateConstraint,
    });
  };
}

// Custom validator for start time not in the past when date is today
@ValidatorConstraint({ name: "isValidStartTime", async: false })
export class IsValidStartTimeConstraint
  implements ValidatorConstraintInterface
{
  validate(startTimeValue: string, args: ValidationArguments): boolean {
    if (!startTimeValue) return true;

    const dateValue = (args.object as CreateAssignmentSessionDto).date;
    if (!dateValue) return true;

    // Build a sessionDate (midnight) in local time
    const [yyyy, mm, dd] = dateValue.split("-").map(Number);
    if (!yyyy || !mm || !dd) return true;
    const sessionDate = new Date(yyyy, mm - 1, dd, 0, 0, 0, 0);

    const today = new Date();
    const todayLocalMidnight = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      0,
      0,
      0,
      0,
    );

    // If date is today, check if start time is not in the past
    if (sessionDate.getTime() === todayLocalMidnight.getTime()) {
      const [hours, minutes] = startTimeValue.split(":").map(Number);
      if (
        Number.isNaN(hours) ||
        Number.isNaN(minutes) ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59
      ) {
        return false;
      }

      // Construct session start datetime on today's date
      const sessionDateTime = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
        hours,
        minutes,
        0,
        0,
      );

      const now = new Date();
      return sessionDateTime.getTime() >= now.getTime();
    }

    return true;
  }

  defaultMessage(): string {
    return "Start time cannot be in the past when scheduling for today";
  }
}

// Custom decorator for start time validation
export function IsValidStartTime(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: "isValidStartTime",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidStartTimeConstraint,
    });
  };
}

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
    example: "2025-09-22",
    description: "Date of the session (YYYY-MM-DD). Cannot be in the past.",
  })
  @IsDefined({ message: "Date is required" })
  @IsNotEmpty({ message: "Date is required" })
  @IsDateString(
    {},
    { message: "Date must be a valid date in YYYY-MM-DD format" },
  )
  @IsNotPastDate({ message: "Date cannot be in the past" })
  date: string;

  @ApiProperty({
    example: "10:00",
    description:
      "Start time of the session (HH:MM format). Cannot be in the past when scheduling for today.",
  })
  @IsDefined({ message: "Start time is required" })
  @IsNotEmpty({ message: "Start time is required" })
  @IsString({ message: "Start time must be a string" })
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: "Start time must be in HH:MM format (e.g., 9:30, 10:00, or 14:30)",
  })
  @IsValidStartTime({
    message: "Start time cannot be in the past when scheduling for today",
  })
  startTime: string;

  @ApiProperty({
    example: 60,
    description: "Duration of the session in minutes (1-480 minutes)",
  })
  @IsDefined({ message: "Duration is required" })
  @IsNotEmpty({ message: "Duration is required" })
  @IsNumber({}, { message: "Duration must be a valid number" })
  @Min(1, { message: "Duration must be at least 1 minute" })
  @Max(480, { message: "Duration cannot exceed 480 minutes (8 hours)" })
  duration: number;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Notes about the session",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MinLength(1, { message: "Notes must be at least 1 character when provided" })
  @MaxLength(500, { message: "Notes must not exceed 500 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;
}

export class UpdateAssignmentSessionDto {
  @ApiProperty({
    example: "OPTIONAL",
    description: "Date of the session (YYYY-MM-DD)",
    required: false,
  })
  @IsOptional()
  @IsDateString(
    {},
    { message: "Date must be a valid date in YYYY-MM-DD format" },
  )
  date?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Start time of the session (HH:MM format)",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Start time must be a string" })
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: "Start time must be in HH:MM format (e.g., 9:30, 10:00, or 14:30)",
  })
  startTime?: string;

  @ApiProperty({
    example: 60,
    description: "Duration of the session in minutes",
    required: false,
  })
  @IsOptional()
  @IsNumber({}, { message: "Duration must be a valid number" })
  @Min(1, { message: "Duration must be at least 1 minute" })
  duration?: number;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Notes about the session",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MinLength(1, { message: "Notes must be at least 1 character when provided" })
  @MaxLength(500, { message: "Notes must not exceed 500 characters" })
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
    example: "550e8400-e29b-41d4-a716-446655440001",
    description: "ID of the assignment",
  })
  assignmentId: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440003",
    description: "ID of the tutor",
  })
  tutorId: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Date of the session (YYYY-MM-DD)",
    required: false,
  })
  date?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Start time of the session (HH:MM format)",
    required: false,
  })
  startTime?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "End time of the session (HH:MM format)",
    required: false,
  })
  endTime?: string;

  @ApiProperty({
    example: 60,
    description: "Duration of the session in minutes",
    required: false,
  })
  duration?: number;

  @ApiProperty({
    example: 50.0,
    description: "Calculated payment based on duration and tutor rate",
    required: false,
  })
  payment?: number;

  @ApiProperty({
    example: SessionStatus.COMPLETED,
    enum: SessionStatus,
    description: "Current status of the session",
  })
  status: SessionStatus;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Notes about the session",
    required: false,
  })
  notes?: string;

  @ApiProperty({
    example: false,
    description: "Whether the session is deleted",
  })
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
  assignment?: {
    id: string;
    title: string;
    description: string;
    status: string;
  };

  @ApiProperty({
    description: "Tutor details",
    required: false,
  })
  tutor?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

// Mapping function to convert AssignmentSession entity to AssignmentSessionResponseDto
export const mapAssignmentSessionToResponseDto = (
  session: AssignmentSession,
): AssignmentSessionResponseDto => {
  return {
    id: session.id,
    assignmentId: session.assignmentId,
    tutorId: session.tutorId,
    date: session.date,
    startTime: session.startTime,
    endTime: session.endTime,
    duration: session.duration,
    payment: session.payment,
    status: session.status,
    notes: session.notes,
    isDeleted: session.isDeleted,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    createdBy: session.createdBy,
    updatedBy: session.updatedBy,
    assignment: session.assignment
      ? {
          id: session.assignment.id,
          title: session.assignment.title,
          description: session.assignment.description,
          status: session.assignment.status,
        }
      : undefined,
    tutor: session.tutor
      ? {
          id: session.tutor.id,
          firstName: session.tutor.firstName,
          lastName: session.tutor.lastName,
          email: session.tutor.email,
        }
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
