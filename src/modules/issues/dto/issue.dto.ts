import {
  IsString,
  IsOptional,
  MaxLength,
  IsUUID,
  IsNotEmpty,
  MinLength,
  IsArray,
  ArrayMinSize,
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
    example: "Category ID from the categories table",
    description: "Category ID from the categories table",
  })
  @IsNotEmpty({ message: "Category ID is required" })
  @IsUUID("4", { message: "Category ID must be a valid UUID" })
  categoryId: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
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
  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Title must be a string" })
  @MinLength(3, { message: "Title must be at least 3 characters" })
  @MaxLength(100, { message: "Title must not exceed 100 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  title?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Category ID from the categories table",
    required: false,
  })
  @IsOptional()
  @IsUUID("4", { message: "Category ID must be a valid UUID" })
  categoryId?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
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

export class UpdateStudentIssuesDto {
  @ApiProperty({
    description: "Array of Issue IDs to assign to the student",
    example: [
      "123e4567-e89b-12d3-a456-426614174001",
      "123e4567-e89b-12d3-a456-426614174002",
    ],
    type: [String],
  })
  @IsNotEmpty({ message: "Issue IDs are required" })
  @IsArray({ message: "Issue IDs must be an array" })
  @ArrayMinSize(1, { message: "At least one issue ID is required" })
  @IsUUID("4", { each: true, message: "Each issue ID must be a valid UUID" })
  issueIds: string[];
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

  @ApiProperty({ example: "OPTIONAL", required: false })
  description?: string;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  updatedAt: Date;

  @ApiProperty({ example: "creator-uuid-here" })
  createdBy: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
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
