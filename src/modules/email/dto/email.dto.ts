import {
  IsString,
  IsEmail,
  IsOptional,
  IsArray,
  IsObject,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class SendEmailDto {
  @ApiProperty({
    example: "user@example.com",
    description: "Recipient email address",
  })
  @IsEmail({}, { message: "Email must be a valid email address" })
  to: string;

  @ApiProperty({
    example: "Welcome to Cardinal Education",
    description: "Email subject",
  })
  @IsString()
  subject: string;

  @ApiProperty({
    example: "<h1>Welcome!</h1><p>Thank you for joining us.</p>",
    description: "HTML content of the email",
    required: false,
  })
  @IsString()
  @IsOptional()
  html?: string;

  @ApiProperty({
    example: "Welcome! Thank you for joining us.",
    description: "Plain text content of the email",
    required: false,
  })
  @IsString()
  @IsOptional()
  text?: string;

  @ApiProperty({
    example: "noreply@cardinal-education.com",
    description: "Sender email address",
    required: false,
  })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @IsOptional()
  from?: string;
}

export class SendBulkEmailDto {
  @ApiProperty({
    example: ["user1@example.com", "user2@example.com"],
    description: "Array of recipient email addresses",
  })
  @IsArray()
  @IsEmail({}, { each: true, message: "Email must be a valid email address" })
  recipients: string[];

  @ApiProperty({
    example: "Important Announcement",
    description: "Email subject",
  })
  @IsString()
  subject: string;

  @ApiProperty({
    example: "<h1>Important Update</h1><p>Please read this announcement.</p>",
    description: "HTML content of the email",
    required: false,
  })
  @IsString()
  @IsOptional()
  html?: string;

  @ApiProperty({
    example: "Important Update - Please read this announcement.",
    description: "Plain text content of the email",
    required: false,
  })
  @IsString()
  @IsOptional()
  text?: string;
}

export class SendNotificationDto {
  @ApiProperty({
    example: "user@example.com",
    description: "Recipient email address",
  })
  @IsEmail({}, { message: "Email must be a valid email address" })
  to: string;

  @ApiProperty({
    example: "Account Update",
    description: "Notification subject",
  })
  @IsString()
  subject: string;

  @ApiProperty({
    example: "Your account has been successfully updated.",
    description: "Notification message",
  })
  @IsString()
  message: string;
}

export class SendTemplateEmailDto {
  @ApiProperty({
    example: "user@example.com",
    description: "Recipient email address",
  })
  @IsEmail({}, { message: "Email must be a valid email address" })
  to: string;

  @ApiProperty({
    example: "d-1234567890abcdef",
    description: "SendGrid template ID",
  })
  @IsString()
  templateId: string;

  @ApiProperty({
    example: { firstName: "John", lastName: "Doe" },
    description: "Dynamic data for template",
    required: false,
  })
  @IsObject()
  @IsOptional()
  dynamicTemplateData?: Record<string, string>;

  @ApiProperty({
    example: "noreply@cardinal-education.com",
    description: "Sender email address",
    required: false,
  })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @IsOptional()
  from?: string;
}
