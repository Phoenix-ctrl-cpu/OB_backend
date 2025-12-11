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
import { Transform, Type } from "class-transformer";
import { ApiProperty, OmitType, PartialType } from "@nestjs/swagger";
import { Gender } from "@common/enums/user.enums";
import { IsStudentDateOfBirth } from "@common/decorators/student-date-of-birth.decorator";

// Base class with all common user details fields
export class BaseUserDetailsDto {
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

  @ApiProperty({
    example: "secondary@example.com",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsEmail({}, { message: "Invalid secondary email format" })
  @MaxLength(255, {
    message: "Secondary email must not exceed 255 characters",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase() || null)
  secondaryEmail?: string | null;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Mobile phone must be a string" })
  @MinLength(10, {
    message: "Mobile phone must be at least 10 characters when provided",
  })
  @Matches(/^\+?\d{10,15}$/, {
    message:
      "Mobile phone must be 10-15 digits with optional + sign at the start",
  })
  @Transform(({ value }) => (value as string)?.trim())
  mobilePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Home phone must be a string" })
  @Matches(/^\+?\d{10,15}$/, {
    message:
      "Home phone must be 10-15 digits with optional + sign at the start",
  })
  @Transform(({ value }) => (value as string)?.trim())
  homePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Work phone must be a string" })
  @Matches(/^\+?\d{10,15}$/, {
    message:
      "Work phone must be 10-15 digits with optional + sign at the start",
  })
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
  @Transform(({ value }) => (value as string)?.trim())
  street?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: "City must be at least 1 character when provided" })
  @MaxLength(50, { message: "City must not exceed 50 characters" })
  @Matches(/^[a-zA-Z .'-]+$/, {
    message:
      "City can only contain letters, spaces, hyphens, periods, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  city?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Matches(/^[A-Z]{2}$/, {
    message: "State must be exactly 2 uppercase letters (US state code)",
  })
  @Transform(({ value }) => (value as string)?.trim().toUpperCase())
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
  @Transform(({ value }) => (value as string)?.trim())
  zip?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, {
    message: "High school must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "High school must not exceed 255 characters" })
  @Matches(/^[a-z0-9 .,'&-]+(?: [a-z0-9 .,'&-]+)*$/i, {
    message:
      "High school can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  @Transform(({ value }) => (value as string)?.trim())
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
  @Matches(/^[a-z0-9 .,'&-]+(?: [a-z0-9 .,'&-]+)*$/i, {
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
  @Transform(({ value }) => (value as string)?.trim())
  major?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: "Minor must be at least 1 character when provided" })
  @MaxLength(255, { message: "Minor must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  minor?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Matches(/^[a-z0-9 .,'&-]+(?: [a-z0-9 .,'&-]+)*$/i, {
    message:
      "School can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  school?: string;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString({ message: "Grade must be a string" })
  @Type(() => String)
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
  @Max(1000, { message: "Hourly rate must not exceed 1000" })
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MaxLength(100000, { message: "Notes must not exceed 100,000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;
}

export class CreateUserDetailsDto extends BaseUserDetailsDto {
  @ApiProperty({ example: "user-uuid-here" })
  @IsNotEmpty({ message: "User ID is required" })
  @IsUUID("4", { message: "User ID must be a valid UUID" })
  userId: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsUUID("4", { message: "Created by must be a valid UUID" })
  createdBy?: string;
}

export class UpdateUserDetailsDto extends PartialType(
  OmitType(BaseUserDetailsDto, [] as const),
) {
  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsUUID("4", { message: "Updated by must be a valid UUID" })
  updatedBy?: string;
}

export class UserDetailsResponseDto extends BaseUserDetailsDto {
  @ApiProperty({ example: "uuid-here" })
  id: string;

  @ApiProperty({ example: "user-uuid-here" })
  userId: string;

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
