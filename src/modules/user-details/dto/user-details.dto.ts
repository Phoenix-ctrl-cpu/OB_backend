import {
  IsString,
  IsEmail,
  IsOptional,
  IsUUID,
  IsDateString,
  IsNumber,
  IsEnum,
  Min,
  Max,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Matches,
} from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { Gender } from "@common/enums/user.enums";
import { IsStudentDateOfBirth } from "@common/decorators/student-date-of-birth.decorator";

export class CreateUserDetailsDto {
  @ApiProperty({ example: "user-uuid-here" })
  @IsNotEmpty({ message: "User ID is required" })
  @IsUUID("4", { message: "User ID must be a valid UUID" })
  userId: string;

  @ApiProperty({
    example: Gender.MALE,
    enum: Gender,
    required: false,
  })
  @IsOptional()
  @IsEnum(Gender, {
    message:
      "Gender must be one of the following values: male, female, other, prefer_not_to_say",
  })
  gender?: Gender;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsStudentDateOfBirth()
  @IsDateString(
    {},
    { message: "Date of birth must be a valid date in YYYY-MM-DD format" },
  )
  dateOfBirth?: string;

  @ApiProperty({ example: "1234567892", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Matches(/^(?!0{10}$)\d{10}$/, {
    message: "Work phone cannot be all zeros",
  })
  @IsEmail({}, { message: "Invalid secondary email format" })
  @MaxLength(255, {
    message: "Secondary email must not exceed 255 characters",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  secondaryEmail?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Mobile phone must be a string" })
  @MinLength(10, {
    message: "Mobile phone must be at least 10 characters when provided",
  })
  @MaxLength(20, { message: "Mobile phone must not exceed 20 characters" })
  @Matches(
    /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/,
    {
      message: "Mobile phone must be a valid phone number format",
    },
  )
  @Transform(({ value }) => (value as string)?.trim())
  mobilePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Home phone must be a string" })
  @MinLength(10, {
    message: "Home phone must be at least 10 characters when provided",
  })
  @MaxLength(20, { message: "Home phone must not exceed 20 characters" })
  @Matches(
    /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/,
    {
      message: "Home phone must be a valid phone number format",
    },
  )
  @Transform(({ value }) => (value as string)?.trim())
  homePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Work phone must be a string" })
  @MinLength(10, {
    message: "Work phone must be at least 10 characters when provided",
  })
  @MaxLength(20, { message: "Work phone must not exceed 20 characters" })
  @Matches(
    /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/,
    {
      message: "Work phone must be a valid phone number format",
    },
  )
  @Transform(({ value }) => (value as string)?.trim())
  workPhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, {
    message: "Street must be at least 1 character when provided",
  })
  @MaxLength(100, { message: "Street must not exceed 100 characters" })
  @Matches(/^[a-zA-Z0-9 ,.'\-]+$/, {
    message:
      "Street can only contain letters, numbers, spaces, commas, periods, hyphens, and apostrophes",
  })
  street?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: "City must be at least 1 character when provided" })
  @MaxLength(50, { message: "City must not exceed 50 characters" })
  @Matches(/^[a-zA-Z .'\-]+$/, {
    message:
      "City can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
  city?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Matches(/^[A-Z]{2}$/, {
    message: "State must be exactly 2 uppercase letters (US state code)",
  })
  state?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{5}(-\d{4})?$/, {
    message: "Zip code must be in US format (12345 or 12345-6789)",
  })
  @Matches(/^(?!0{5}(-0{4})?$)\d{5}(-\d{4})?$/, {
    message: "Zip code cannot be all zeros",
  })
  zip?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, {
    message: "High school must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "High school must not exceed 255 characters" })
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "High school can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  highSchool?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, {
    message: "Undergrad university must be at least 1 character when provided",
  })
  @MaxLength(255, {
    message: "Undergrad university must not exceed 255 characters",
  })
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "Undergrad university can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  undergradUniversity?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: "Major must be at least 1 character when provided" })
  @MaxLength(255, { message: "Major must not exceed 255 characters" })
  major?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: "Minor must be at least 1 character when provided" })
  @MaxLength(255, { message: "Minor must not exceed 255 characters" })
  minor?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "School can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  school?: string;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsNumber({}, { message: "Grade must be a number" })
  @Min(1, { message: "Grade must be at least 1" })
  @Max(12, { message: "Grade must not exceed 12" })
  @Type(() => Number)
  grade?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    {
      message: "Hourly rate must be a valid number with up to 2 decimal places",
    },
  )
  @Min(0, { message: "Hourly rate must be at least 0" })
  @Max(999999.99, { message: "Hourly rate must not exceed 999999.99" })
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MaxLength(500, { message: "Notes must not exceed 500 characters" })
  notes?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsUUID("4", { message: "Created by must be a valid UUID" })
  createdBy?: string;
}

export class UpdateUserDetailsDto {
  @ApiProperty({
    example: Gender.FEMALE,
    enum: Gender,
    required: false,
  })
  @IsOptional()
  @IsEnum(Gender, {
    message:
      "Gender must be one of the following values: male, female, other, prefer_not_to_say",
  })
  gender?: Gender;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsStudentDateOfBirth()
  @IsDateString(
    {},
    { message: "Date of birth must be a valid date in YYYY-MM-DD format" },
  )
  dateOfBirth?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsEmail({}, { message: "Invalid secondary email format" })
  @MaxLength(255, {
    message: "Secondary email must not exceed 255 characters",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  secondaryEmail?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Mobile phone must be a string" })
  @MinLength(10, {
    message: "Mobile phone must be at least 10 characters when provided",
  })
  @MaxLength(20, { message: "Mobile phone must not exceed 20 characters" })
  @Matches(
    /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/,
    {
      message: "Mobile phone must be a valid phone number format",
    },
  )
  @Transform(({ value }) => (value as string)?.trim())
  mobilePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Home phone must be a string" })
  @MinLength(10, {
    message: "Home phone must be at least 10 characters when provided",
  })
  @MaxLength(20, { message: "Home phone must not exceed 20 characters" })
  @Matches(
    /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/,
    {
      message: "Home phone must be a valid phone number format",
    },
  )
  @Transform(({ value }) => (value as string)?.trim())
  homePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Work phone must be a string" })
  @MinLength(10, {
    message: "Work phone must be at least 10 characters when provided",
  })
  @MaxLength(20, { message: "Work phone must not exceed 20 characters" })
  @Matches(
    /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/,
    {
      message: "Work phone must be a valid phone number format",
    },
  )
  @Transform(({ value }) => (value as string)?.trim())
  workPhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, {
    message: "Street must be at least 1 character when provided",
  })
  @MaxLength(100, { message: "Street must not exceed 100 characters" })
  @Matches(/^[a-zA-Z0-9 ,.'\-]+$/, {
    message:
      "Street can only contain letters, numbers, spaces, commas, periods, hyphens, and apostrophes",
  })
  street?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: "City must be at least 1 character when provided" })
  @MaxLength(50, { message: "City must not exceed 50 characters" })
  @Matches(/^[a-zA-Z .'\-]+$/, {
    message:
      "City can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
  city?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Matches(/^[A-Z]{2}$/, {
    message: "State must be exactly 2 uppercase letters (US state code)",
  })
  state?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{5}(-\d{4})?$/, {
    message: "Zip code must be in US format (12345 or 12345-6789)",
  })
  @Matches(/^(?!0{5}(-0{4})?$)\d{5}(-\d{4})?$/, {
    message: "Zip code cannot be all zeros",
  })
  zip?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, {
    message: "High school must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "High school must not exceed 255 characters" })
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "High school can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  highSchool?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, {
    message: "Undergrad university must be at least 1 character when provided",
  })
  @MaxLength(255, {
    message: "Undergrad university must not exceed 255 characters",
  })
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "Undergrad university can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  undergradUniversity?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: "Major must be at least 1 character when provided" })
  @MaxLength(255, { message: "Major must not exceed 255 characters" })
  major?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: "Minor must be at least 1 character when provided" })
  @MaxLength(255, { message: "Minor must not exceed 255 characters" })
  minor?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "School can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  school?: string;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsNumber({}, { message: "Grade must be a number" })
  @Min(1, { message: "Grade must be at least 1" })
  @Max(12, { message: "Grade must not exceed 12" })
  @Type(() => Number)
  grade?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    {
      message: "Hourly rate must be a valid number with up to 2 decimal places",
    },
  )
  @Min(0, { message: "Hourly rate must be at least 0" })
  @Max(999999.99, { message: "Hourly rate must not exceed 999999.99" })
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MaxLength(500, { message: "Notes must not exceed 500 characters" })
  notes?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsUUID("4", { message: "Updated by must be a valid UUID" })
  updatedBy?: string;
}

export class UserDetailsResponseDto {
  @ApiProperty({ example: "uuid-here" })
  id: string;

  @ApiProperty({ example: "user-uuid-here" })
  userId: string;

  @ApiProperty({
    example: Gender.MALE,
    enum: Gender,
    required: false,
  })
  gender?: Gender;

  @ApiProperty({ example: "OPTIONAL", required: false })
  dateOfBirth?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  secondaryEmail?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  homePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  workPhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  street?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  city?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  state?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  zip?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  highSchool?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  undergradUniversity?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  major?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  minor?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  school?: string;

  @ApiProperty({ example: 10, required: false })
  grade?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  hourlyRate?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  notes?: string;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  createdAt: string;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  updatedAt: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  createdBy?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  updatedBy?: string;
}

export class GetUserDetailsByUserIdDto {
  @ApiProperty({ example: "user-uuid-here" })
  @IsUUID()
  userId: string;
}
