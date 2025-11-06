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
import { Student } from "@userEntities/student.entity";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";

export class CreateParentDto {
  @ApiProperty({
    example: "test@gmail.com",
    description: "Parent's email address",
    required: true,
  })
  @IsNotEmpty({ message: "Email is required" })
  @IsEmail({}, { message: "Invalid email format" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email: string;

  @ApiProperty({
    example: "Jane",
    description: "Parent's first name",
    required: true,
  })
  @IsNotEmpty({ message: "First name is required" })
  @IsString({ message: "First name must be a string" })
  @MinLength(2, { message: "First name must be at least 2 characters" })
  @MaxLength(50, { message: "First name must not exceed 50 characters" })
  @Matches(/^[a-zA-Z ,.'-]{2,50}$/, {
    message:
      "First name can only contain letters, spaces, hyphens, apostrophes, commas, and dots (2-50 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  firstName: string;

  @ApiProperty({
    example: "Doe",
    description: "Parent's last name",
    required: true,
  })
  @IsNotEmpty({ message: "Last name is required" })
  @IsString({ message: "Last name must be a string" })
  @MinLength(2, { message: "Last name must be at least 2 characters" })
  @MaxLength(50, { message: "Last name must not exceed 50 characters" })
  @Matches(/^[a-zA-Z ,.'-]{2,50}$/, {
    message:
      "Last name can only contain letters, spaces, hyphens, apostrophes, commas, and dots (2-50 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  lastName: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Street address (optional)",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Street must be a string" })
  @MinLength(1, {
    message: "Street must be at least 1 character when provided",
  })
  @MaxLength(100, { message: "Street must not exceed 100 characters" })
  @Matches(/^[a-zA-Z0-9 ,.'\-]+$/, {
    message:
      "Street can only contain letters, numbers, spaces, commas, periods, hyphens, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  street?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "City (optional)",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "City must be a string" })
  @MinLength(1, { message: "City must be at least 1 character when provided" })
  @MaxLength(50, { message: "City must not exceed 50 characters" })
  @Matches(/^[a-zA-Z .'\-]+$/, {
    message:
      "City can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  city?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "State (optional)",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "State must be a string" })
  @Matches(/^[A-Z]{2}$/, {
    message: "State must be exactly 2 uppercase letters (US state code)",
  })
  @Transform(({ value }) => (value as string)?.trim().toUpperCase())
  state?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Zip code (optional)",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Zip code must be a string" })
  @Matches(/^\d{5}(-\d{4})?$/, {
    message: "Zip code must be in US format (12345 or 12345-6789)",
  })
  @Matches(/^(?!0{5}(-0{4})?$)\d{5}(-\d{4})?$/, {
    message: "Zip code cannot be all zeros",
  })
  @Transform(({ value }) => (value as string)?.trim())
  zip?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Mobile phone number (optional)",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Mobile phone must be a string" })
  @Matches(/^\d{10}$/, {
    message: "Mobile phone must be exactly 10 digits (US format)",
  })
  @Matches(/^(?!0{10}$)\d{10}$/, {
    message: "Mobile phone cannot be all zeros",
  })
  @Transform(({ value }) => (value as string)?.trim())
  mobilePhone?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Home phone number (optional)",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Home phone must be a string" })
  @Matches(/^\d{10}$/, {
    message: "Home phone must be exactly 10 digits (US format)",
  })
  @Matches(/^(?!0{10}$)\d{10}$/, {
    message: "Home phone cannot be all zeros",
  })
  @Transform(({ value }) => (value as string)?.trim())
  homePhone?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Work phone number (optional)",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Work phone must be a string" })
  @Matches(/^\d{10}$/, {
    message: "Work phone must be exactly 10 digits (US format)",
  })
  @Matches(/^(?!0{10}$)\d{10}$/, {
    message: "Work phone cannot be all zeros",
  })
  @Transform(({ value }) => (value as string)?.trim())
  workPhone?: string;
}

export class UpdateParentDto {
  @ApiProperty({
    example: "OPTIONAL",
    description: "Parent's first name (optional)",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "First name must be a string" })
  @MinLength(2, { message: "First name must be at least 2 characters" })
  @MaxLength(50, { message: "First name must not exceed 50 characters" })
  @Matches(/^[a-zA-Z ,.'-]{2,50}$/, {
    message:
      "First name can only contain letters, spaces, hyphens, apostrophes, commas, and dots (2-50 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  firstName?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Parent's last name (optional)",
    required: false,
  })
  @IsOptional()
  @IsString({ message: "Last name must be a string" })
  @MinLength(2, { message: "Last name must be at least 2 characters" })
  @MaxLength(50, { message: "Last name must not exceed 50 characters" })
  @Matches(/^[a-zA-Z ,.'-]{2,50}$/, {
    message:
      "Last name can only contain letters, spaces, hyphens, apostrophes, commas, and dots (2-50 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  lastName?: string;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Street address (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: "Street must be a string" })
  @MinLength(1, {
    message: "Street must be at least 1 character when provided",
  })
  @MaxLength(100, { message: "Street must not exceed 100 characters" })
  @Matches(/^[a-zA-Z0-9 ,.'\-]+$/, {
    message:
      "Street can only contain letters, numbers, spaces, commas, periods, hyphens, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  street?: string;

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
  @Matches(/^[a-zA-Z .'\-]+$/, {
    message:
      "City can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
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
  @MaxLength(100, { message: "State must not exceed 100 characters" })
  @Matches(/^[a-zA-Z\s\-'.]+$/, {
    message:
      "State can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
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
  zip?: string | null;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Mobile phone number (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: "Mobile phone must be a string" })
  @Matches(/^\d{10}$/, {
    message: "Mobile phone must be exactly 10 digits (US format)",
  })
  @Matches(/^(?!0{10}$)\d{10}$/, {
    message: "Mobile phone cannot be all zeros",
  })
  @MaxLength(20, { message: "Mobile phone must not exceed 20 characters" })
  @Matches(
    /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/,
    {
      message: "Mobile phone must be a valid phone number format",
    },
  )
  mobilePhone?: string | null;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Home phone number (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: "Home phone must be a string" })
  @Matches(/^\d{10}$/, {
    message: "Home phone must be exactly 10 digits (US format)",
  })
  @Matches(/^(?!0{10}$)\d{10}$/, {
    message: "Home phone cannot be all zeros",
  })
  @MaxLength(20, { message: "Home phone must not exceed 20 characters" })
  @Matches(
    /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/,
    {
      message: "Home phone must be a valid phone number format",
    },
  )
  homePhone?: string | null;

  @ApiProperty({
    example: "OPTIONAL",
    description: "Work phone number (optional, set to null to remove)",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: "Work phone must be a string" })
  @Matches(/^\d{10}$/, {
    message: "Work phone must be exactly 10 digits (US format)",
  })
  @Matches(/^(?!0{10}$)\d{10}$/, {
    message: "Work phone cannot be all zeros",
  })
  @MaxLength(20, { message: "Work phone must not exceed 20 characters" })
  @Matches(
    /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/,
    {
      message: "Work phone must be a valid phone number format",
    },
  )
  workPhone?: string | null;
}

export class ParentResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "jane.doe@example.com" })
  email: string;

  @ApiProperty({ example: "Jane" })
  firstName: string;

  @ApiProperty({ example: "Doe" })
  lastName: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  street?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  city?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  state?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  zip?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  homePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  workPhone?: string;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  updatedAt: Date;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  createdBy?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  updatedBy?: string;

  @ApiProperty({
    type: [Student],
    example: "OPTIONAL",
    required: false,
  })
  students?: Student[];
}

export class ParentWithStudentsResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "jane.doe@example.com" })
  email: string;

  @ApiProperty({ example: "Jane" })
  firstName: string;

  @ApiProperty({ example: "Doe" })
  lastName: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  street?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  city?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  state?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  zip?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  homePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  workPhone?: string;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  updatedAt: Date;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  createdBy?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  updatedBy?: string;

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
