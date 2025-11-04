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
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { User } from "@userEntities/user.entity";
import { Subject } from "@subjectEntities/subject.entity";
import { Assignment } from "@assignmentEntities/assignment.entity";
import { Student } from "@userEntities/student.entity";
import { Parent } from "@userEntities/parent.entity";

export class CreateAssignmentDto {
  @ApiProperty({ example: "Math Assignment 1" })
  @IsString()
  title: string;

  @ApiProperty({ example: "Complete calculus problems", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  description?: string;

  @ApiProperty({ example: 3600, required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsNumber()
  duration?: number;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  tutorId: string;

  @ApiProperty({ example: 50, required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  clientRate?: number;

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
  @IsArray()
  @ArrayMinSize(1, { message: "At least one student ID is required" })
  @IsUUID(4, { each: true })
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
  @IsArray()
  @ArrayMinSize(1, { message: "At least one subject ID is required" })
  @IsUUID(4, { each: true })
  subjectIds: string[];
}

export class UpdateAssignmentDto {
  @ApiProperty({ example: "Math Assignment 1", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  title?: string;

  @ApiProperty({ example: "Complete calculus problems", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  description?: string;

  @ApiProperty({ example: 3600, required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsNumber()
  duration?: number;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsUUID()
  tutorId?: string;

  @ApiProperty({
    example: "active",
    enum: ["active", "inactive", "pending"],
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @IsIn(["active", "inactive", "pending"])
  status?: string;

  @ApiProperty({ example: 50, required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  clientRate?: number;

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
  @IsArray()
  @ArrayMinSize(1, {
    message: "At least one student ID is required when studentIds is provided",
  })
  @IsUUID(4, { each: true })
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
  @IsArray()
  @ArrayMinSize(1, {
    message: "At least one subject ID is required when subjectIds is provided",
  })
  @IsUUID(4, { each: true })
  @IsOptional()
  subjectIds?: string[];
}

export class CreateAssignmentStudentDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  assignmentId: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  studentId: string;

  @ApiProperty({ example: "2025-12-31", required: false })
  @IsOptional()
  targetDate?: Date;

  @ApiProperty({ example: "2025-12-30", required: false })
  @IsOptional()
  completionDate?: Date;
}

export class UpdateAssignmentStudentDto {
  @ApiProperty({
    example: "active",
    enum: ["active", "inactive", "pending", "completed"],
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @IsIn(["active", "inactive", "pending", "completed"])
  status?: string;

  @ApiProperty({ example: "2025-12-31", required: false })
  @IsOptional()
  targetDate?: Date;

  @ApiProperty({ example: "2025-12-30", required: false })
  @IsOptional()
  completionDate?: Date;
}

export class UpdateAssignmentStudentStatusDto {
  @ApiProperty({
    example: "active",
    enum: ["active", "inactive", "pending", "completed"],
    required: true,
  })
  @IsString()
  @IsIn(["active", "inactive", "pending", "completed"])
  status?: string;
}

export class CreateAssignmentSubjectDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  assignmentId: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  subjectId: string;
}

export class UpdateAssignmentSubjectDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsUUID()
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
    example: "active",
    enum: ["active", "inactive", "pending", "completed"],
  })
  @IsString()
  status: string;

  @ApiProperty({ example: "2025-12-31", required: false })
  @IsDate()
  @IsOptional()
  targetDate?: Date;

  @ApiProperty({ example: "2025-12-30", required: false })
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

  @ApiProperty({ example: "Math Assignment 1" })
  @IsString()
  title: string;

  @ApiProperty({ example: "Complete calculus problems", required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 3600, required: false })
  @IsNumber()
  @IsOptional()
  duration?: number;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  tutorId: string;

  @ApiProperty({
    example: "active",
    enum: ["active", "inactive", "pending", "completed"],
  })
  @IsString()
  status: string;

  @ApiProperty({ example: 50, required: false })
  @IsNumber()
  @IsOptional()
  clientRate?: number;

  @ApiProperty({ example: 40, required: false })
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
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
  })
  @IsUUID()
  @IsOptional()
  createdBy?: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
  })
  @IsUUID()
  @IsOptional()
  updatedBy?: string;

  @ApiProperty({ type: () => User })
  tutor: User;

  @ApiProperty({ type: () => User, required: false })
  @IsOptional()
  createdByUser?: User;

  @ApiProperty({ type: () => User, required: false })
  @IsOptional()
  updatedByUser?: User;

  @ApiProperty({ type: [AssignmentStudentResponseDto], required: false })
  @IsOptional()
  students?: AssignmentStudentResponseDto[];

  @ApiProperty({ type: [AssignmentSubjectResponseDto], required: false })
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
    duration: assignment.duration,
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
    example: "active",
    enum: ["active", "inactive", "pending", "completed"],
  })
  @IsString()
  status: string;

  @ApiProperty({ example: "2025-12-31", required: false })
  @IsDate()
  @IsOptional()
  targetDate?: Date;

  @ApiProperty({ example: "2025-12-30", required: false })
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

  @ApiProperty({ type: [Parent], required: false })
  @IsOptional()
  parents?: Parent[];
}

// Comprehensive Assignment Response DTO with Students and Parents
export class AssignmentWithStudentsAndParentsResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  id: string;

  @ApiProperty({ example: "Math Assignment 1" })
  @IsString()
  title: string;

  @ApiProperty({ example: "Complete calculus problems", required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 3600, required: false })
  @IsNumber()
  @IsOptional()
  duration?: number;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  tutorId: string;

  @ApiProperty({
    example: "active",
    enum: ["active", "inactive", "pending", "completed"],
  })
  @IsString()
  status: string;

  @ApiProperty({ example: 50, required: false })
  @IsNumber()
  @IsOptional()
  clientRate?: number;

  @ApiProperty({ example: 40, required: false })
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
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
  })
  @IsUUID()
  @IsOptional()
  createdBy?: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
  })
  @IsUUID()
  @IsOptional()
  updatedBy?: string;

  @ApiProperty({ type: () => User })
  tutor: User;

  @ApiProperty({ type: () => User, required: false })
  @IsOptional()
  createdByUser?: User;

  @ApiProperty({ type: () => User, required: false })
  @IsOptional()
  updatedByUser?: User;

  @ApiProperty({ type: [StudentWithParentsResponseDto], required: false })
  @IsOptional()
  students?: StudentWithParentsResponseDto[];

  @ApiProperty({ type: [AssignmentSubjectResponseDto], required: false })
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
    duration: assignment.duration,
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
