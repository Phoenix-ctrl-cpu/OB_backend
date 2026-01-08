import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsOptional,
  IsEmail,
  IsDateString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Matches,
} from "class-validator";
import { Transform } from "class-transformer";
import { IsPersonName } from "@common/decorators/person-name.decorator";
import { Student } from "@userEntities/student.entity";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";
import { BasePersonFieldsDto } from "./base-person-fields.dto";
import { BasePersonResponseDto } from "./base-person-response.dto";

// Helper function for transforming nullable string fields (empty strings to null)
const transformNullableString = ({ value }: { value: unknown }) => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  }
  return value as string | null;
};

// Helper function for transforming nullable email fields (empty strings to null, trim and lowercase)
const transformNullableEmail = ({ value }: { value: unknown }) => {
  if (typeof value === "string") {
    const trimmed = value.trim().toLowerCase();
    return trimmed.length === 0 ? null : trimmed;
  }
  return value as string | null;
};

// Base class with common parent fields to avoid duplication
export class BaseParentFieldsDto extends BasePersonFieldsDto {
  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Work phone must be a string" })
  @Matches(/^\+?\d{10,15}$/, {
    message:
      "Work phone must be 10-15 digits with optional + sign at the start",
  })
  @Transform(({ value }) => (value as string)?.trim())
  workPhone?: string;

  @ApiProperty({
    example: "billing@example.com",
    description: "Billing email address (optional)",
    required: false,
  })
  @IsOptional()
  @MaxLength(255, { message: "Billing email must not exceed 255 characters" })
  @IsEmail({}, { message: "Invalid billing email format" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Billing email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  billingEmail?: string;
}

export class CreateParentDto extends BaseParentFieldsDto {
  @ApiProperty({
    example: "test@gmail.com",
    description: "Parent's email address",
    required: true,
  })
  @IsNotEmpty({ message: "Email is required" })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Invalid email format" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email: string;

  @IsNotEmpty({ message: "First name is required" })
  @ApiProperty({
    example: "Jane",
    description: "Parent's first name",
    required: true,
  })
  @IsString({ message: "First name must be a string" })
  @MinLength(2, { message: "First name must be at least 2 characters" })
  @MaxLength(50, { message: "First name must not exceed 50 characters" })
  @IsPersonName({
    message:
      "First name must start with a letter and can only contain letters, spaces, backticks, and apostrophes (2-50 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  firstName: string;

  @IsNotEmpty({ message: "Last name is required" })
  @ApiProperty({
    example: "Doe",
    description: "Parent's last name",
    required: true,
  })
  @IsString({ message: "Last name must be a string" })
  @MinLength(2, { message: "Last name must be at least 2 characters" })
  @MaxLength(50, { message: "Last name must not exceed 50 characters" })
  @IsPersonName({
    message:
      "Last name must start with a letter and can only contain letters, spaces, backticks, and apostrophes (2-50 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  lastName: string;
}

export class UpdateParentDto extends BaseParentFieldsDto {
  @ApiProperty({
    example: "test@gmail.com",
    description: "Parent's email address",
    required: false,
  })
  @IsOptional()
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Invalid email format" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email?: string;

  // Override to allow null values for optional removal
  @ApiProperty({
    example: "OPTIONAL",
    description: "Street (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: "Street must be a string" })
  @MinLength(1, {
    message: "Street must be at least 1 character when provided",
  })
  @MaxLength(100, { message: "Street must not exceed 100 characters" })
  @Transform(transformNullableString)
  street?: string | null;

  @ApiProperty({
    example: "OPTIONAL",
    description: "City (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: "City must be a string" })
  @MinLength(1, { message: "City must be at least 1 character when provided" })
  @MaxLength(50, { message: "City must not exceed 50 characters" })
  @Matches(/^[a-zA-Z][a-zA-Z .'-]*$/, {
    message:
      "City must start with a letter and can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
  @Transform(transformNullableString)
  city?: string | null;

  @ApiProperty({
    example: "OPTIONAL",
    description: "State (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: "State must be a string" })
  @Matches(/^[A-Z]{2}$/, {
    message: "State must be exactly 2 uppercase letters (US state code)",
  })
  @Transform(transformNullableString)
  @Transform(({ value }) => (value as string)?.toUpperCase())
  state?: string | null;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Zip code (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: "Zip code must be a string" })
  @Matches(/^\d{5}(-\d{4})?$/, {
    message: "Zip code must be in US format (12345 or 12345-6789)",
  })
  @Matches(/^(?!0{5}(-0{4})?$)\d{5}(-\d{4})?$/, {
    message: "Zip code cannot be all zeros",
  })
  @Transform(transformNullableString)
  zip?: string | null;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Mobile phone number (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @Transform(transformNullableString)
  mobilePhone?: string | null;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Home phone number (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @Transform(transformNullableString)
  homePhone?: string | null;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Work phone number (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @Transform(transformNullableString)
  workPhone?: string | null;

  @ApiProperty({
    example: "billing@example.com",
    description: "Billing email address (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @MaxLength(255, { message: "Billing email must not exceed 255 characters" })
  @IsEmail({}, { message: "Invalid billing email format" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Billing email must be in a valid format",
  })
  @Transform(transformNullableEmail)
  billingEmail?: string | null;
}

// Base class for common parent response fields
export class BaseParentResponseDto extends BasePersonResponseDto {
  @ApiProperty({ example: "OPTIONAL", required: false })
  workPhone?: string;

  @ApiProperty({
    example: "billing@example.com",
    description: "Billing email address",
    required: false,
  })
  billingEmail?: string;
}

export class ParentResponseDto extends BaseParentResponseDto {
  @ApiProperty({
    type: [Student],
    example: "OPTIONAL",
    required: false,
  })
  students?: Student[];
}

export class ParentWithStudentsResponseDto extends BaseParentResponseDto {
  @ApiProperty({ type: [Student] })
  students: Student[];
}

export class ParentQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}
