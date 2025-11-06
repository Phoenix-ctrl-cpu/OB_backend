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
  @IsString({ message: "Street must be a string" })
  @MinLength(1, {
    message: "Street must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "Street must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  street?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "City must be a string" })
  @MinLength(1, { message: "City must be at least 1 character when provided" })
  @MaxLength(100, { message: "City must not exceed 100 characters" })
  @Matches(/^[a-zA-Z\s\-'.]+$/, {
    message:
      "City can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  city?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "State must be a string" })
  @MinLength(2, {
    message: "State must be at least 2 characters when provided",
  })
  @MaxLength(100, { message: "State must not exceed 100 characters" })
  @Matches(/^[a-zA-Z\s\-'.]+$/, {
    message:
      "State can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  state?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Zip code must be a string" })
  @MinLength(5, {
    message: "Zip code must be at least 5 characters when provided",
  })
  @MaxLength(20, { message: "Zip code must not exceed 20 characters" })
  @Matches(/^[0-9\-\s]+$/, {
    message: "Zip code can only contain numbers, hyphens, and spaces",
  })
  @Transform(({ value }) => (value as string)?.trim())
  zip?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "High school must be a string" })
  @MinLength(1, {
    message: "High school must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "High school must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  highSchool?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Undergrad university must be a string" })
  @MinLength(1, {
    message: "Undergrad university must be at least 1 character when provided",
  })
  @MaxLength(255, {
    message: "Undergrad university must not exceed 255 characters",
  })
  @Transform(({ value }) => (value as string)?.trim())
  undergradUniversity?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Major must be a string" })
  @MinLength(1, {
    message: "Major must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "Major must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  major?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Minor must be a string" })
  @MinLength(1, {
    message: "Minor must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "Minor must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  minor?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "School must be a string" })
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  school?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Grade must be a string" })
  @MinLength(1, {
    message: "Grade must be at least 1 character when provided",
  })
  @MaxLength(50, { message: "Grade must not exceed 50 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  grade?: string;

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
  @IsString({ message: "Notes must be a string" })
  @MaxLength(5000, { message: "Notes must not exceed 5000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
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
  @IsString({ message: "Street must be a string" })
  @MinLength(1, {
    message: "Street must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "Street must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  street?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "City must be a string" })
  @MinLength(1, { message: "City must be at least 1 character when provided" })
  @MaxLength(100, { message: "City must not exceed 100 characters" })
  @Matches(/^[a-zA-Z\s\-'.]+$/, {
    message:
      "City can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  city?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "State must be a string" })
  @MinLength(2, {
    message: "State must be at least 2 characters when provided",
  })
  @MaxLength(100, { message: "State must not exceed 100 characters" })
  @Matches(/^[a-zA-Z\s\-'.]+$/, {
    message:
      "State can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  state?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Zip code must be a string" })
  @MinLength(5, {
    message: "Zip code must be at least 5 characters when provided",
  })
  @MaxLength(20, { message: "Zip code must not exceed 20 characters" })
  @Matches(/^[0-9\-\s]+$/, {
    message: "Zip code can only contain numbers, hyphens, and spaces",
  })
  @Transform(({ value }) => (value as string)?.trim())
  zip?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "High school must be a string" })
  @MinLength(1, {
    message: "High school must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "High school must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  highSchool?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Undergrad university must be a string" })
  @MinLength(1, {
    message: "Undergrad university must be at least 1 character when provided",
  })
  @MaxLength(255, {
    message: "Undergrad university must not exceed 255 characters",
  })
  @Transform(({ value }) => (value as string)?.trim())
  undergradUniversity?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Major must be a string" })
  @MinLength(1, {
    message: "Major must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "Major must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  major?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Minor must be a string" })
  @MinLength(1, {
    message: "Minor must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "Minor must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  minor?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "School must be a string" })
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  school?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Grade must be a string" })
  @MinLength(1, {
    message: "Grade must be at least 1 character when provided",
  })
  @MaxLength(50, { message: "Grade must not exceed 50 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  grade?: string;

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
  @IsString({ message: "Notes must be a string" })
  @MaxLength(5000, { message: "Notes must not exceed 5000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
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

  @ApiProperty({ example: "OPTIONAL", required: false })
  grade?: string;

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
