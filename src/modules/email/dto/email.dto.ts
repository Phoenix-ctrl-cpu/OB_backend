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

export class SendEmailDto {
  @ApiProperty({
    example: "Recipient email address",
    description: "Recipient email address",
  })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  to: string;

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

  @ApiProperty({
    example: "OPTIONAL",
    description: "Sender email address",
    required: false,
  })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  @IsOptional()
  @IsEmail({}, { message: "Sender email must be a valid email address" })
  @MaxLength(255, { message: "Sender email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  from?: string;
}

export class SendBulkEmailDto {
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
  @MinLength(1, {
    message: "HTML content must be at least 1 character when provided",
  })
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
  @MinLength(1, {
    message: "Text content must be at least 1 character when provided",
  })
  @MaxLength(100000, {
    message: "Text content must not exceed 100000 characters",
  })
  @Transform(({ value }) => (value as string)?.trim())
  text?: string;
}

export class SendNotificationDto {
  @ApiProperty({
    example: "Recipient email address",
    description: "Recipient email address",
  })
  @IsNotEmpty({ message: "Recipient email is required" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  to: string;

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

export class SendTemplateEmailDto {
  @ApiProperty({
    example: "user@example.com",
    description: "Recipient email address",
  })
  @IsNotEmpty({ message: "Recipient email is required" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  to: string;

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

  @ApiProperty({
    example: "OPTIONAL",
    description: "Sender email address",
    required: false,
  })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  @IsOptional()
  @IsEmail({}, { message: "Sender email must be a valid email address" })
  @MaxLength(255, { message: "Sender email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  from?: string;
}
