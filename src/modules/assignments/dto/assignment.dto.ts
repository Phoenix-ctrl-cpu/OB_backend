import {
  IsString,
  IsOptional,
  IsNumber,
  IsUUID,
  IsIn,
  IsArray,
  IsDate,
  ArrayMinSize,
  ValidateIf,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Min,
  Max,
} from "class-validator";
import { Transform, Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { User } from "@userEntities/user.entity";
import { Subject } from "@subjectEntities/subject.entity";
import { Assignment } from "@assignmentEntities/assignment.entity";
import { Student } from "@userEntities/student.entity";
import { Parent } from "@userEntities/parent.entity";

export class CreateAssignmentDto {
  @ApiProperty({ example: "Math Assignment 1", required: false })
  @IsOptional()
  @IsString({ message: "Title must be a string" })
  @MinLength(2, { message: "Title must be at least 2 characters" })
  @MaxLength(200, { message: "Title must not exceed 200 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  title?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MinLength(1, {
    message: "Description must be at least 1 character when provided",
  })
  @MaxLength(5000, { message: "Description must not exceed 5000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  description?: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsNotEmpty({ message: "Tutor ID is required" })
  @IsUUID("4", { message: "Tutor ID must be a valid UUID" })
  tutorId: string;

  @ApiProperty({ example: 50, required: true })
  @IsNotEmpty({ message: "Client rate is required" })
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false },
    {
      message: "Client rate must be a valid number with up to 2 decimal places",
    },
  )
  @Min(0.01, { message: "Client rate must be at least 0.01" })
  @Max(1000, { message: "Client rate must be less than 1000" })
  clientRate: number;

  @ApiProperty({ example: 40, required: true })
  @IsNotEmpty({ message: "Tutor rate is required" })
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false },
    {
      message: "Tutor rate must be a valid number with up to 2 decimal places",
    },
  )
  @Min(0.01, { message: "Tutor rate must be at least 0.01" })
  @Max(1000, { message: "Tutor rate must be less than 1000" })
  tutorRate: number;

  @ApiProperty({
    example: [
      "550e8400-e29b-41d4-a716-446655440001",
      "550e8400-e29b-41d4-a716-446655440002",
    ],
    description:
      "Array of student IDs to assign to this assignment. At least one student ID is required. Students will be assigned with 'active' status by default.",
    required: true,
    type: [String],
    isArray: true,
  })
  @IsNotEmpty({ message: "Student IDs are required" })
  @IsArray({ message: "Student IDs must be an array" })
  @ArrayMinSize(1, { message: "At least one student ID is required" })
  @IsUUID(4, {
    each: true,
    message: "Each student ID must be a valid UUID",
  })
  studentIds: string[];

  @ApiProperty({
    example: [
      "550e8400-e29b-41d4-a716-446655440003",
      "550e8400-e29b-41d4-a716-446655440004",
    ],
    description:
      "Array of subject IDs to assign to this assignment. At least one subject ID is required.",
    required: true,
    type: [String],
    isArray: true,
  })
  @IsNotEmpty({ message: "Subject IDs are required" })
  @IsArray({ message: "Subject IDs must be an array" })
  @ArrayMinSize(1, { message: "At least one subject ID is required" })
  @IsUUID(4, {
    each: true,
    message: "Each subject ID must be a valid UUID",
  })
  subjectIds: string[];
}

export class UpdateAssignmentDto {
  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString({ message: "Title must be a string" })
  @MinLength(2, { message: "Title must be at least 2 characters" })
  @MaxLength(200, { message: "Title must not exceed 200 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  title?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(500, { message: "Description must not exceed 500 characters" })
  @IsString({ message: "Description must be a string" })
  @MinLength(1, {
    message: "Description must be at least 1 character when provided",
  })
  @MaxLength(5000, { message: "Description must not exceed 5000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  description?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  @IsUUID("4", { message: "Tutor ID must be a valid UUID" })
  tutorId?: string;

  @ApiProperty({
    example: "OPTIONAL",
    enum: ["active", "inactive", "pending"],
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Status must be a string" })
  @IsIn(["active", "inactive", "pending"], {
    message: "Status must be one of: active, inactive, pending",
  })
  status?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    {
      message: "Client rate must be a valid number with up to 2 decimal places",
    },
  )
  @Min(0, { message: "Client rate must be at least 0" })
  @Max(1000, { message: "Client rate must be less than 1000" })
  clientRate?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    {
      message: "Tutor rate must be a valid number with up to 2 decimal places",
    },
  )
  @Min(0, { message: "Tutor rate must be at least 0" })
  @Max(1000, { message: "Tutor rate must be less than 1000" })
  tutorRate?: number;

  @ApiProperty({
    example: [
      "550e8400-e29b-41d4-a716-446655440001",
      "550e8400-e29b-41d4-a716-446655440002",
    ],
    description:
      "Array of student IDs to assign to this assignment (replaces ALL existing student assignments). If provided, at least one student ID is required. Students will be assigned with 'active' status by default.",
    required: false,
    type: [String],
    isArray: true,
  })
  @ValidateIf((o: UpdateAssignmentDto) => o.studentIds !== undefined)
  @IsArray({ message: "Student IDs must be an array" })
  @ArrayMinSize(1, {
    message: "At least one student ID is required when studentIds is provided",
  })
  @IsUUID(4, {
    each: true,
    message: "Each student ID must be a valid UUID",
  })
  @IsOptional()
  studentIds?: string[];

  @ApiProperty({
    example: [
      "550e8400-e29b-41d4-a716-446655440003",
      "550e8400-e29b-41d4-a716-446655440004",
    ],
    description:
      "Array of subject IDs to assign to this assignment (replaces ALL existing subject assignments). If provided, at least one subject ID is required.",
    required: false,
    type: [String],
    isArray: true,
  })
  @ValidateIf((o: UpdateAssignmentDto) => o.subjectIds !== undefined)
  @IsArray({ message: "Subject IDs must be an array" })
  @ArrayMinSize(1, {
    message: "At least one subject ID is required when subjectIds is provided",
  })
  @IsUUID(4, {
    each: true,
    message: "Each subject ID must be a valid UUID",
  })
  @IsOptional()
  subjectIds?: string[];
}

export class CreateAssignmentStudentDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsNotEmpty({ message: "Assignment ID is required" })
  @IsUUID("4", { message: "Assignment ID must be a valid UUID" })
  assignmentId: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsNotEmpty({ message: "Student ID is required" })
  @IsUUID("4", { message: "Student ID must be a valid UUID" })
  studentId: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  targetDate?: Date;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  completionDate?: Date;
}

export class UpdateAssignmentStudentDto {
  @ApiProperty({
    example: "OPTIONAL",
    enum: ["active", "inactive", "pending", "completed"],
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Status must be a string" })
  @IsIn(["active", "inactive", "pending", "completed"], {
    message: "Status must be one of: active, inactive, pending, completed",
  })
  status?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  targetDate?: Date;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  completionDate?: Date;
}

export class UpdateAssignmentStudentStatusDto {
  @ApiProperty({
    example: "OPTIONAL",
    enum: ["active", "inactive", "pending", "completed"],
    required: true,
  })
  @IsNotEmpty({ message: "Status is required" })
  @IsString({ message: "Status must be a string" })
  @IsIn(["active", "inactive", "pending", "completed"], {
    message: "Status must be one of: active, inactive, pending, completed",
  })
  status?: string;
}

export class CreateAssignmentSubjectDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsNotEmpty({ message: "Assignment ID is required" })
  @IsUUID("4", { message: "Assignment ID must be a valid UUID" })
  assignmentId: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsNotEmpty({ message: "Subject ID is required" })
  @IsUUID("4", { message: "Subject ID must be a valid UUID" })
  subjectId: string;
}

export class UpdateAssignmentSubjectDto {
  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  @IsUUID("4", { message: "Updated by must be a valid UUID" })
  updatedBy?: string;
}

// Response DTOs for Assignment with Students and Subjects
export class AssignmentStudentResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  id: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440001" })
  @IsUUID()
  studentId: string;

  @ApiProperty({
    example: "OPTIONAL",
    enum: ["active", "inactive", "pending", "completed"],
  })
  @IsString()
  status: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsDate()
  @IsOptional()
  targetDate?: Date;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsDate()
  @IsOptional()
  completionDate?: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  updatedAt: Date;

  @ApiProperty({ type: () => Student })
  student: Student;
}

export class AssignmentSubjectResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  id: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440002" })
  @IsUUID()
  subjectId: string;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  updatedAt: Date;

  @ApiProperty({ type: () => Subject })
  subject: Subject;
}

export class AssignmentResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  id: string;

  @ApiProperty({ example: "Math Assignment 1", required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  tutorId: string;

  @ApiProperty({
    example: "OPTIONAL",
    enum: ["active", "inactive", "pending", "completed"],
  })
  @IsString()
  status: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsNumber()
  @IsOptional()
  clientRate?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsNumber()
  @IsOptional()
  tutorRate?: number;

  @ApiProperty({ example: false })
  @IsOptional()
  isDeleted: boolean;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  updatedAt: Date;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsUUID()
  @IsOptional()
  createdBy?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsUUID()
  @IsOptional()
  updatedBy?: string;

  @ApiProperty({ type: () => User })
  tutor: User;

  @ApiProperty({ type: () => User, example: "OPTIONAL", required: false })
  @IsOptional()
  createdByUser?: User;

  @ApiProperty({ type: () => User, example: "OPTIONAL", required: false })
  @IsOptional()
  updatedByUser?: User;

  @ApiProperty({
    type: [AssignmentStudentResponseDto],
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  students?: AssignmentStudentResponseDto[] | StudentWithParentsResponseDto[];

  @ApiProperty({
    type: [AssignmentSubjectResponseDto],
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  subjects?: AssignmentSubjectResponseDto[];
}

// Mapping function to convert Assignment entity to AssignmentResponseDto
export const mapAssignmentToResponseDto = (
  assignment: Assignment,
): AssignmentResponseDto => {
  return {
    id: assignment.id,
    title: assignment.title,
    description: assignment.description,
    tutorId: assignment.tutorId,
    status: assignment.status,
    clientRate: assignment.clientRate,
    tutorRate: assignment.tutorRate,
    isDeleted: assignment.isDeleted,
    createdAt: assignment.createdAt,
    updatedAt: assignment.updatedAt,
    createdBy: assignment.createdBy,
    updatedBy: assignment.updatedBy,
    tutor: assignment.tutor,
    createdByUser: assignment.createdByUser,
    updatedByUser: assignment.updatedByUser,
    students: assignment.students,
    subjects: assignment.subjects,
  };
};

// Response DTO for Student with Parents
export class StudentWithParentsResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  id: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440001" })
  @IsUUID()
  studentId: string;

  @ApiProperty({
    example: "OPTIONAL",
    enum: ["active", "inactive", "pending", "completed"],
  })
  @IsString()
  status: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsDate()
  @IsOptional()
  targetDate?: Date;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsDate()
  @IsOptional()
  completionDate?: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  updatedAt: Date;

  @ApiProperty({ type: () => Student })
  student: Student;

  @ApiProperty({ type: [Parent], example: "OPTIONAL", required: false })
  @IsOptional()
  parents?: Parent[];
}

// Comprehensive Assignment Response DTO with Students and Parents
export class AssignmentWithStudentsAndParentsResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  id: string;

  @ApiProperty({ example: "Math Assignment 1", required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  tutorId: string;

  @ApiProperty({
    example: "OPTIONAL",
    enum: ["active", "inactive", "pending", "completed"],
  })
  @IsString()
  status: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsNumber()
  @IsOptional()
  clientRate?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsNumber()
  @IsOptional()
  tutorRate?: number;

  @ApiProperty({ example: false })
  @IsOptional()
  isDeleted: boolean;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  updatedAt: Date;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsUUID()
  @IsOptional()
  createdBy?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsUUID()
  @IsOptional()
  updatedBy?: string;

  @ApiProperty({ type: () => User })
  tutor: User;

  @ApiProperty({ type: () => User, example: "OPTIONAL", required: false })
  @IsOptional()
  createdByUser?: User;

  @ApiProperty({ type: () => User, example: "OPTIONAL", required: false })
  @IsOptional()
  updatedByUser?: User;

  @ApiProperty({
    type: [StudentWithParentsResponseDto],
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  students?: StudentWithParentsResponseDto[];

  @ApiProperty({
    type: [AssignmentSubjectResponseDto],
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  subjects?: AssignmentSubjectResponseDto[];
}

// Mapping function to convert Assignment entity to AssignmentWithStudentsAndParentsResponseDto
export const mapAssignmentToStudentsAndParentsResponseDto = (
  assignment: Assignment,
  studentsWithParents: StudentWithParentsResponseDto[],
): AssignmentWithStudentsAndParentsResponseDto => {
  return {
    id: assignment.id,
    title: assignment.title,
    description: assignment.description,
    tutorId: assignment.tutorId,
    status: assignment.status,
    clientRate: assignment.clientRate,
    tutorRate: assignment.tutorRate,
    isDeleted: assignment.isDeleted,
    createdAt: assignment.createdAt,
    updatedAt: assignment.updatedAt,
    createdBy: assignment.createdBy,
    updatedBy: assignment.updatedBy,
    tutor: assignment.tutor,
    createdByUser: assignment.createdByUser,
    updatedByUser: assignment.updatedByUser,
    students: studentsWithParents,
    subjects: assignment.subjects,
  };
};

// Mapping function for paginated assignments
export const mapPaginatedAssignmentsToResponseDto = (paginatedData: {
  data: Assignment[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}) => {
  return {
    data: paginatedData.data.map(mapAssignmentToResponseDto),
    page: paginatedData.page,
    limit: paginatedData.limit,
    total: paginatedData.total,
    totalPages: paginatedData.totalPages,
    hasNext: paginatedData.hasNext,
    hasPrev: paginatedData.hasPrev,
  };
};
