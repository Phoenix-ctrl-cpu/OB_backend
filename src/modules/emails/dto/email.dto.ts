import { IsString, IsOptional, IsEmail, IsNotEmpty } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Email } from "@emailEntities/email.entity";

export class CreateEmailDto {
  @ApiProperty({ example: "user1@example.com,user2@example.com" })
  @IsString()
  recipients: string;

  @ApiProperty({ example: "Welcome to our platform" })
  @IsString()
  subject: string;

  @ApiProperty({
    example:
      "Thank you for joining our platform. We are excited to have you on board!",
  })
  @IsString()
  body: string;

  @ApiProperty({ example: "system" })
  @IsString()
  source: string;
}

export class UpdateEmailDto {
  @ApiProperty({
    example: "user1@example.com,user2@example.com",
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  recipients?: string;

  @ApiProperty({ example: "Welcome to our platform", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  subject?: string;

  @ApiProperty({
    example:
      "Thank you for joining our platform. We are excited to have you on board!",
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  body?: string;

  @ApiProperty({ example: "system", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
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
    example:
      "Thank you for joining our platform. We are excited to have you on board!",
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

  @ApiProperty({ example: "updater-uuid-here", required: false })
  updatedBy?: string;
}

// DTO for Having Trouble Form Submission
export class HavingTroubleFormDto {
  @ApiProperty({
    example: "john.doe@example.com",
    description: "Email address of the person submitting the form",
  })
  @IsEmail({}, { message: "Please provide a valid email address" })
  @IsNotEmpty({ message: "Email is required" })
  email: string;

  @ApiProperty({
    example: "John Doe",
    description: "Full name of the person submitting the form",
  })
  @IsString({ message: "Name must be a string" })
  @IsNotEmpty({ message: "Name is required" })
  name: string;

  @ApiProperty({
    example:
      "I'm having trouble logging into my account. The password reset email is not being sent.",
    description: "Description of the issue or problem",
  })
  @IsString({ message: "Message must be a string" })
  @IsNotEmpty({ message: "Message is required" })
  message: string;

  @ApiProperty({
    example: "Login Issue",
    description: "Subject or category of the issue",
    required: false,
  })
  @IsString({ message: "Subject must be a string" })
  @IsOptional()
  subject?: string;
}

// Response DTO for Having Trouble Form Submission
export class HavingTroubleFormResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "connect@cardinaleducation.com" })
  recipients: string;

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

// Helper function to map Email entity to HavingTroubleFormResponseDto
export function mapEmailToHavingTroubleResponseDto(
  email: Email,
): HavingTroubleFormResponseDto {
  return {
    id: email.id,
    recipients: email.recipients,
    subject: email.subject,
    createdAt: email.createdAt,
    source: email.source,
  };
}
