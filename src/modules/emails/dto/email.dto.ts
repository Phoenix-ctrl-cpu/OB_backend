import {
  IsString,
  IsOptional,
  IsEmail,
  IsNotEmpty,
  MaxLength,
  MinLength,
  Matches,
} from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { Email } from "@emailEntities/email.entity";

export class CreateEmailDto {
  @ApiProperty({ example: "user1@example.com,user2@example.com" })
  @IsNotEmpty({ message: "Recipients are required" })
  @IsString({ message: "Recipients must be a string" })
  @MinLength(1, { message: "Recipients must be at least 1 character" })
  @MaxLength(5000, { message: "Recipients must not exceed 5000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  recipients: string;

  @ApiProperty({ example: "Welcome to our platform" })
  @IsNotEmpty({ message: "Subject is required" })
  @IsString({ message: "Subject must be a string" })
  @MinLength(1, { message: "Subject must be at least 1 character" })
  @MaxLength(500, { message: "Subject must not exceed 500 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  subject: string;

  @ApiProperty({
    example: "OPTIONAL",
  })
  @IsNotEmpty({ message: "Body is required" })
  @IsString({ message: "Body must be a string" })
  @MinLength(1, { message: "Body must be at least 1 character" })
  @MaxLength(50000, { message: "Body must not exceed 50000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  body: string;

  @ApiProperty({ example: "system" })
  @IsNotEmpty({ message: "Source is required" })
  @IsString({ message: "Source must be a string" })
  @MinLength(1, { message: "Source must be at least 1 character" })
  @MaxLength(100, { message: "Source must not exceed 100 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  source: string;
}

export class UpdateEmailDto {
  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Recipients must be a string" })
  @MinLength(1, { message: "Recipients must be at least 1 character" })
  @MaxLength(5000, { message: "Recipients must not exceed 5000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  recipients?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Subject must be a string" })
  @MinLength(1, { message: "Subject must be at least 1 character" })
  @MaxLength(500, { message: "Subject must not exceed 500 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  subject?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Body must be a string" })
  @MinLength(1, { message: "Body must be at least 1 character" })
  @MaxLength(50000, { message: "Body must not exceed 50000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  body?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Source must be a string" })
  @MinLength(1, { message: "Source must be at least 1 character" })
  @MaxLength(100, { message: "Source must not exceed 100 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  source?: string;
}

export class EmailResponseDto {
  @ApiProperty({ example: "uuid-here" })
  id: string;

  @ApiProperty({ example: "user1@example.com,user2@example.com" })
  recipients: string;

  @ApiProperty({ example: "Welcome to our platform" })
  subject: string;

  @ApiProperty({
    example: "OPTIONAL",
  })
  body: string;

  @ApiProperty({ example: "system" })
  source: string;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  updatedAt: Date;

  @ApiProperty({ example: "creator-uuid-here" })
  createdBy: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  updatedBy?: string;
}

// DTO for Having Trouble Form Submission
export class HavingTroubleFormDto {
  @ApiProperty({
    example: "Email address of the person submitting the form",
    description: "Email address of the person submitting the form",
  })
  @IsEmail({}, { message: "Please provide a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @IsNotEmpty({ message: "Email is required" })
  @MaxLength(255, { message: "Email must not be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email: string;

  @ApiProperty({
    example: "John Doe",
    description: "Full name of the person submitting the form",
  })
  @IsNotEmpty({ message: "Name is required" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(100, { message: "Name must not exceed 100 characters" })
  @Matches(/^[a-zA-Z ,.'-]{2,100}$/, {
    message:
      "Name can only contain letters, spaces, hyphens, apostrophes, commas, and dots (2-100 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  name: string;

  @ApiProperty({
    example:
      "I'm having trouble logging into my account. The password reset email is not being sent.",
    description: "Description of the issue or problem",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Message must be a string" })
  @MaxLength(1000, { message: "Message must not exceed 1000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  message?: string;
}

// Response DTO for Having Trouble Form Submission
export class HavingTroubleFormResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "Having Trouble Form Submission - Login Issue" })
  subject: string;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "having-trouble-form" })
  source: string;
}

// Helper function to map Email entity to EmailResponseDto
export function mapEmailToResponseDto(email: Email): EmailResponseDto {
  return {
    id: email.id,
    recipients: email.recipients,
    subject: email.subject,
    body: email.body,
    source: email.source,
    createdAt: email.createdAt,
    updatedAt: email.updatedAt,
    createdBy: email.createdBy,
    updatedBy: email.updatedBy,
  };
}

// DTO for Email Search with specific field filters
export class EmailSearchDto {
  @ApiProperty({
    example: 1,
    required: false,
    description: "Page number for pagination",
  })
  @IsOptional()
  @Transform(({ value }) =>
    value ? Number.parseInt(value as string, 10) : undefined,
  )
  page?: number;

  @ApiProperty({
    example: 20,
    required: false,
    description: "Number of items per page",
  })
  @IsOptional()
  @Transform(({ value }) =>
    value ? Number.parseInt(value as string, 10) : undefined,
  )
  limit?: number;

  @ApiProperty({
    example: "createdAt",
    required: false,
    description: "Field to sort by",
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiProperty({
    example: "DESC",
    required: false,
    description: "Sort order (ASC or DESC)",
  })
  @IsOptional()
  @IsString()
  sortOrder?: "ASC" | "DESC";

  @ApiProperty({
    example: "john@example.com",
    required: false,
    description: "Filter by recipients (partial match)",
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value as string)?.trim())
  recipients?: string;

  @ApiProperty({
    example: "Welcome",
    required: false,
    description: "Filter by subject (partial match)",
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value as string)?.trim())
  subject?: string;

  @ApiProperty({
    example: "password reset",
    required: false,
    description: "Filter by body content (partial match)",
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value as string)?.trim())
  body?: string;

  @ApiProperty({
    example: "welcome-email",
    required: false,
    description: "Filter by source/type",
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value as string)?.trim())
  source?: string;

  @ApiProperty({
    example: "2024-01-01",
    required: false,
    description: "Filter emails sent from this date (inclusive)",
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value as string)?.trim())
  sentFrom?: string;

  @ApiProperty({
    example: "2024-12-31",
    required: false,
    description: "Filter emails sent to this date (inclusive)",
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value as string)?.trim())
  sentTo?: string;
}

// Helper function to map Email entity to HavingTroubleFormResponseDto
export function mapEmailToHavingTroubleResponseDto(
  email: Email,
): HavingTroubleFormResponseDto {
  return {
    id: email.id,
    subject: email.subject,
    createdAt: email.createdAt,
    source: email.source,
  };
}
