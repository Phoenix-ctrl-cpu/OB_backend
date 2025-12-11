import {
  IsString,
  IsEmail,
  IsOptional,
  IsArray,
  IsObject,
  MaxLength,
  Matches,
  IsNotEmpty,
  MinLength,
  ArrayMinSize,
} from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";

/**
 * Base class for recipient email field validation
 * Extend this class to avoid duplication of email validation
 */
export class BaseRecipientEmailDto {
  @ApiProperty({
    example: "user@example.com",
    description: "Recipient email address",
  })
  @IsNotEmpty({ message: "Recipient email is required" })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  to: string;
}

/**
 * Base class for optional sender email field validation
 * Extend this class to avoid duplication of optional email validation
 */
export class BaseOptionalSenderEmailDto {
  @ApiProperty({
    example: "OPTIONAL",
    description: "Sender email address",
    required: false,
  })
  @IsOptional()
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  from?: string;
}

/**
 * Base class for subject field validation
 * Extend this class to avoid duplication of subject validation
 */
export class BaseSubjectFieldDto {
  @ApiProperty({
    example: "Email Subject",
    description: "Email subject",
  })
  @IsNotEmpty({ message: "Subject is required" })
  @IsString({ message: "Subject must be a string" })
  @MinLength(1, { message: "Subject must be at least 1 character" })
  @MaxLength(500, { message: "Subject must not exceed 500 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  subject: string;
}

// Base class for common email content fields
export class BaseEmailContentDto {
  @ApiProperty({
    example: "OPTIONAL",
    description: "HTML content of the email",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "HTML content must be a string" })
  @MinLength(1, {
    message: "HTML content must be at least 1 character when provided",
  })
  html?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Plain text content of the email",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Text content must be a string" })
  @MinLength(1, {
    message: "Text content must be at least 1 character when provided",
  })
  @Transform(({ value }) => (value as string)?.trim())
  text?: string;
}

// Combined base class for DTOs that need both recipient and optional sender email
export class BaseEmailWithFromDto extends BaseRecipientEmailDto {
  @ApiProperty({
    example: "OPTIONAL",
    description: "Sender email address",
    required: false,
  })
  @IsOptional()
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  from?: string;
}

export class SendEmailDto extends BaseEmailWithFromDto {
  @ApiProperty({
    example: "Welcome to Cardinal Education",
    description: "Email subject",
  })
  @IsString({ message: "Subject must be a string" })
  @MaxLength(200, { message: "Subject must not exceed 200 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  subject: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "HTML content of the email",
    required: false,
  })
  @IsString({ message: "HTML content must be a string" })
  @IsOptional()
  @MaxLength(10000, {
    message: "HTML content must not exceed 10000 characters",
  })
  html?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Plain text content of the email",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Text content must be a string" })
  @MinLength(1, {
    message: "Text content must be at least 1 character when provided",
  })
  @MaxLength(100000, {
    message: "Text content must not exceed 100000 characters",
  })
  @Transform(({ value }) => (value as string)?.trim())
  text?: string;
}

export class SendBulkEmailDto extends BaseEmailContentDto {
  @ApiProperty({
    example: ["user1@example.com", "user2@example.com"],
    description: "Array of recipient email addresses",
  })
  @IsNotEmpty({ message: "Recipients are required" })
  @IsArray({ message: "Recipients must be an array" })
  @ArrayMinSize(1, { message: "At least one recipient is required" })
  @IsEmail(
    {},
    {
      each: true,
      message: "Each recipient must be a valid email address",
    },
  )
  @Transform(({ value }) => {
    if (!Array.isArray(value)) return value as string[];
    // Trim, filter out empty strings, convert to lowercase, and de-duplicate
    const processedEmails = value
      .map((email: string) => email.trim().toLowerCase())
      .filter((email) => email && email.length > 0);
    // Convert to Set and back to array to ensure uniqueness
    return [...new Set(processedEmails)];
  })
  recipients: string[];

  @ApiProperty({
    example: "OPTIONAL",
    description: "Email subject",
  })
  @IsNotEmpty({ message: "Subject is required" })
  @IsString({ message: "Subject must be a string" })
  @MinLength(1, { message: "Subject must be at least 1 character" })
  @MaxLength(500, { message: "Subject must not exceed 500 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  subject: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "HTML content of the email",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "HTML content must be a string" })
  @MaxLength(100000, {
    message: "HTML content must not exceed 100000 characters",
  })
  @Transform(({ value }) => (value as string)?.trim())
  html?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Plain text content of the email",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Text content must be a string" })
  @MaxLength(100000, {
    message: "Text content must not exceed 100000 characters",
  })
  @Transform(({ value }) => (value as string)?.trim())
  text?: string;
}

export class SendNotificationDto extends BaseRecipientEmailDto {
  @ApiProperty({
    example: "Account Update",
    description: "Notification subject",
  })
  @IsNotEmpty({ message: "Subject is required" })
  @IsString({ message: "Subject must be a string" })
  @MinLength(1, { message: "Subject must be at least 1 character" })
  @MaxLength(500, { message: "Subject must not exceed 500 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  subject: string;

  @ApiProperty({
    example: "Your account has been successfully updated.",
    description: "Notification message",
  })
  @IsNotEmpty({ message: "Message is required" })
  @IsString({ message: "Message must be a string" })
  @MinLength(1, { message: "Message must be at least 1 character" })
  @MaxLength(10000, { message: "Message must not exceed 10000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  message: string;
}

export class SendTemplateEmailDto extends BaseEmailWithFromDto {
  @ApiProperty({
    example: "d-1234567890abcdef",
    description: "SendGrid template ID",
  })
  @IsNotEmpty({ message: "Template ID is required" })
  @IsString({ message: "Template ID must be a string" })
  @MinLength(1, { message: "Template ID must be at least 1 character" })
  @MaxLength(100, { message: "Template ID must not exceed 100 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  templateId: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Dynamic data for template",
    required: false,
  })
  @IsOptional()
  @IsObject({ message: "Dynamic template data must be an object" })
  dynamicTemplateData?: Record<string, string>;
}
