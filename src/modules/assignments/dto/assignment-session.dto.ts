import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsOptional,
  IsUUID,
  IsNotEmpty,
  IsDateString,
  IsNumber,
  Min,
} from "class-validator";
import {
  AssignmentSession,
  SessionStatus,
} from "@assignmentEntities/assignment-session.entity";
import { PaginatedResponseDto } from "@common/dto/pagination.dto";

export class CreateAssignmentSessionDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "ID of the assignment",
  })
  @IsUUID()
  @IsNotEmpty()
  assignmentId: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440002",
    description: "ID of the tutor",
  })
  @IsUUID()
  @IsNotEmpty()
  tutorId: string;

  @ApiProperty({
    example: "2025-09-22",
    description: "Date of the session (YYYY-MM-DD)",
  })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({
    example: "10:00",
    description: "Start time of the session (HH:MM format)",
  })
  @IsString()
  @IsNotEmpty()
  startTime: string;

  @ApiProperty({
    example: 60,
    description: "Duration of the session in minutes",
  })
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  duration: number;

  @ApiProperty({
    example: "Math tutoring session for calculus problems",
    description: "Notes about the session",
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  notes?: string;
}

export class UpdateAssignmentSessionDto {
  @ApiProperty({
    example: "2025-09-22",
    description: "Date of the session (YYYY-MM-DD)",
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsDateString()
  date?: string;

  @ApiProperty({
    example: "10:00",
    description: "Start time of the session (HH:MM format)",
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  startTime?: string;

  @ApiProperty({
    example: 60,
    description: "Duration of the session in minutes",
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  duration?: number;

  @ApiProperty({
    example: "Student struggled with integration by parts",
    description: "Notes about the session",
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  notes?: string;
}

export class AssignmentSessionResponseDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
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
    example: "2025-09-22",
    description: "Date of the session (YYYY-MM-DD)",
    required: false,
  })
  date?: string;

  @ApiProperty({
    example: "10:00",
    description: "Start time of the session (HH:MM format)",
    required: false,
  })
  startTime?: string;

  @ApiProperty({
    example: "11:00",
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
    example: "Student struggled with integration by parts",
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
    example: "2025-09-22T09:00:00.000Z",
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
    example: "550e8400-e29b-41d4-a716-446655440002",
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
    duration: number;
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
          duration: session.assignment.duration,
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
