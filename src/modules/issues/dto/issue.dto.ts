import {
  IsString,
  IsOptional,
  MaxLength,
  IsUUID,
  IsNotEmpty,
  MinLength,
} from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { Issue } from "@issueEntities/issue.entity";

export class CreateIssueDto {
  @ApiProperty({ example: "Login Issues" })
  @IsNotEmpty({ message: "Title is required" })
  @IsString({ message: "Title must be a string" })
  @MinLength(3, { message: "Title must be at least 3 characters" })
  @MaxLength(100, { message: "Title must not exceed 100 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  title: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Category ID from the categories table",
  })
  @IsNotEmpty({ message: "Category ID is required" })
  @IsUUID("4", { message: "Category ID must be a valid UUID" })
  categoryId: string;

  @ApiProperty({ example: "User cannot login to the system", required: false })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MinLength(1, {
    message: "Description must be at least 1 character when provided",
  })
  @MaxLength(5000, {
    message: "Description must not exceed 5000 characters",
  })
  @Transform(({ value }) => (value as string)?.trim())
  description?: string;
}

export class UpdateIssueDto {
  @ApiProperty({ example: "Login Issues", required: false })
  @IsOptional()
  @IsString({ message: "Title must be a string" })
  @MinLength(3, { message: "Title must be at least 3 characters" })
  @MaxLength(100, { message: "Title must not exceed 100 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  title?: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Category ID from the categories table",
    required: false,
  })
  @IsOptional()
  @IsUUID("4", { message: "Category ID must be a valid UUID" })
  categoryId?: string;

  @ApiProperty({ example: "User cannot login to the system", required: false })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MinLength(1, {
    message: "Description must be at least 1 character when provided",
  })
  @MaxLength(5000, {
    message: "Description must not exceed 5000 characters",
  })
  @Transform(({ value }) => (value as string)?.trim())
  description?: string;
}

export class AssignIssueToStudentDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsNotEmpty({ message: "Student ID is required" })
  @IsUUID("4", { message: "Student ID must be a valid UUID" })
  studentId: string;
}

export class RemoveIssueFromStudentDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsNotEmpty({ message: "Student ID is required" })
  @IsUUID("4", { message: "Student ID must be a valid UUID" })
  studentId: string;
}

export class CategoryDto {
  @ApiProperty({ example: "uuid-here" })
  id: string;

  @ApiProperty({ example: "Technical" })
  name: string;

  @ApiProperty({ example: "Technical issues related to system functionality" })
  description?: string;
}

export class IssueResponseDto {
  @ApiProperty({ example: "uuid-here" })
  id: string;

  @ApiProperty({ example: "Login Issues" })
  title: string;

  @ApiProperty({ type: CategoryDto })
  category: CategoryDto;

  @ApiProperty({ example: "User cannot login to the system", required: false })
  description?: string;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  updatedAt: Date;

  @ApiProperty({ example: "creator-uuid-here" })
  createdBy: string;

  @ApiProperty({ example: "updater-uuid-here", required: false })
  updatedBy?: string;
}

// Helper function to map Issue entity to IssueResponseDto
export function mapIssueToResponseDto(issue: Issue): IssueResponseDto {
  return {
    id: issue.id,
    title: issue.title,
    category: {
      id: issue.category.id,
      name: issue.category.name,
      description: issue.category.description,
    },
    description: issue.description,
    createdAt: issue.createdAt,
    updatedAt: issue.updatedAt,
    createdBy: issue.createdBy,
    updatedBy: issue.updatedBy,
  };
}
