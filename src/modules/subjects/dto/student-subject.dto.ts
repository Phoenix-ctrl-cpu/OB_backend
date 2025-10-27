import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsUUID } from "class-validator";

export class AssignSubjectToStudentDto {
  @ApiProperty({
    description: "Student ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsNotEmpty()
  @IsString()
  @IsUUID()
  studentId: string;

  @ApiProperty({
    description: "Subject ID",
    example: "123e4567-e89b-12d3-a456-426614174001",
  })
  @IsNotEmpty()
  @IsString()
  @IsUUID()
  subjectId: string;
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
    example: "123e4567-e89b-12d3-a456-426614174003",
    required: false,
  })
  createdBy?: string;

  @ApiProperty({
    description: "Updated by user ID",
    example: "123e4567-e89b-12d3-a456-426614174003",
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
