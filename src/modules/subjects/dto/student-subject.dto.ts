import { ApiProperty } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsString,
  IsUUID,
  IsArray,
  ArrayMinSize,
} from "class-validator";

export class AssignSubjectToStudentDto {
  @ApiProperty({
    description: "Student ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsNotEmpty({ message: "Student ID is required" })
  @IsString({ message: "Student ID must be a string" })
  @IsUUID("4", { message: "Student ID must be a valid UUID" })
  studentId: string;

  @ApiProperty({
    description: "Subject ID",
    example: "123e4567-e89b-12d3-a456-426614174001",
  })
  @IsNotEmpty({ message: "Subject ID is required" })
  @IsString({ message: "Subject ID must be a string" })
  @IsUUID("4", { message: "Subject ID must be a valid UUID" })
  subjectId: string;
}

export class UpdateStudentSubjectsDto {
  @ApiProperty({
    description: "Array of Subject IDs to assign to the student",
    example: [
      "123e4567-e89b-12d3-a456-426614174001",
      "123e4567-e89b-12d3-a456-426614174002",
    ],
    type: [String],
  })
  @IsNotEmpty({ message: "Subject IDs are required" })
  @IsArray({ message: "Subject IDs must be an array" })
  @ArrayMinSize(1, { message: "At least one subject ID is required" })
  @IsUUID("4", { each: true, message: "Each subject ID must be a valid UUID" })
  subjectIds: string[];
}

export class StudentSubjectResponseDto {
  @ApiProperty({
    description: "Student-Subject assignment ID",
    example: "123e4567-e89b-12d3-a456-426614174002",
  })
  id: string;

  @ApiProperty({
    description: "Student ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  studentId: string;

  @ApiProperty({
    description: "Subject ID",
    example: "123e4567-e89b-12d3-a456-426614174001",
  })
  subjectId: string;

  @ApiProperty({
    description: "Student details",
    type: "object",
  })
  student: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };

  @ApiProperty({
    description: "Subject details",
    type: "object",
  })
  subject: {
    id: string;
    name: string;
  };

  @ApiProperty({
    description: "Creation date",
    example: "2024-01-15T10:30:00Z",
  })
  createdAt: Date;

  @ApiProperty({
    description: "Last update date",
    example: "2024-01-15T10:30:00Z",
  })
  updatedAt: Date;

  @ApiProperty({
    description: "Created by user ID",
    example: "OPTIONAL",
    required: false,
  })
  createdBy?: string;

  @ApiProperty({
    description: "Updated by user ID",
    example: "OPTIONAL",
    required: false,
  })
  updatedBy?: string;
}

export class StudentSubjectListResponseDto {
  @ApiProperty({
    description: "List of student-subject assignments",
    type: [StudentSubjectResponseDto],
  })
  data: StudentSubjectResponseDto[];

  @ApiProperty({
    description: "Total number of records",
    example: 25,
  })
  total: number;

  @ApiProperty({
    description: "Current page number",
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: "Number of items per page",
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: "Total number of pages",
    example: 3,
  })
  totalPages: number;
}
