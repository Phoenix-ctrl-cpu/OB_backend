import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsNotEmpty } from "class-validator";

export class GlobalSearchQueryDto {
  @ApiProperty({
    description:
      "Search term to search across first name, last name, full name, and email. Supports full name searches like 'John Doe'.",
    required: false,
    example: "John Doe",
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: "Search query cannot be empty" })
  searchQuery?: string;
}

// Response DTOs for each entity type
export class StudentSearchResultDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "John" })
  firstName: string;

  @ApiProperty({ example: "Doe" })
  lastName: string;

  @ApiProperty({ example: "john.doe@example.com" })
  email: string;

  @ApiProperty({ example: "High School Name", required: false })
  school?: string;

  @ApiProperty({ example: "10", required: false })
  grade?: string;

  @ApiProperty({ example: "active" })
  status: string;

  @ApiProperty({ example: "555-1234", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "555-5678", required: false })
  homePhone?: string;
}

export class ParentSearchResultDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440001" })
  id: string;

  @ApiProperty({ example: "Jane" })
  firstName: string;

  @ApiProperty({ example: "Doe" })
  lastName: string;

  @ApiProperty({ example: "jane.doe@example.com" })
  email: string;

  @ApiProperty({ example: "555-1234", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "555-5678", required: false })
  homePhone?: string;

  @ApiProperty({ example: "555-9012", required: false })
  workPhone?: string;
}

export class TutorSearchResultDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440002" })
  id: string;

  @ApiProperty({ example: "Michael" })
  firstName: string;

  @ApiProperty({ example: "Smith" })
  lastName: string;

  @ApiProperty({ example: "michael.smith@example.com" })
  email: string;

  @ApiProperty({ example: "tutor" })
  type: string;

  @ApiProperty({ example: "active" })
  status: string;
}

export class AssignmentSearchResultDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440003" })
  id: string;

  @ApiProperty({ example: 1001 })
  pId: number;

  @ApiProperty({ example: "Math Assignment - Algebra" })
  title: string;

  @ApiProperty({ example: "Advanced algebra homework" })
  description: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440002" })
  tutorId: string;

  @ApiProperty({ example: "active" })
  status: string;

  @ApiProperty({ example: 50, required: false })
  clientRate?: number;

  @ApiProperty({ example: 40, required: false })
  tutorRate?: number;
}

export class GlobalSearchResponseDto {
  @ApiProperty({
    description: "Array of matching students",
    type: [StudentSearchResultDto],
  })
  students: StudentSearchResultDto[];

  @ApiProperty({
    description: "Array of matching parents",
    type: [ParentSearchResultDto],
  })
  parents: ParentSearchResultDto[];

  @ApiProperty({
    description: "Array of matching tutors",
    type: [TutorSearchResultDto],
  })
  tutors: TutorSearchResultDto[];

  @ApiProperty({
    description:
      "Array of matching assignments (only for users with assignment:list permission)",
    type: [AssignmentSearchResultDto],
    required: false,
  })
  assignments?: AssignmentSearchResultDto[];

  @ApiProperty({
    description: "Total count of matching students",
    example: 5,
  })
  studentCount: number;

  @ApiProperty({
    description: "Total count of matching parents",
    example: 3,
  })
  parentCount: number;

  @ApiProperty({
    description: "Total count of matching tutors",
    example: 2,
  })
  tutorCount: number;

  @ApiProperty({
    description:
      "Total count of matching assignments (only for users with assignment:list permission)",
    example: 4,
    required: false,
  })
  assignmentCount?: number;
}
