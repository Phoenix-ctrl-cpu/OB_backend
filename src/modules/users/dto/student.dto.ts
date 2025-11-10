import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsOptional,
  IsEnum,
  IsEmail,
  IsDateString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Matches,
  Max,
  Min,
  IsNumber,
} from "class-validator";
import { Transform, Type } from "class-transformer";
import { Gender } from "@common/enums/user.enums";
import { StudentStatus } from "@common/enums/student.enum";
import { Parent } from "@userEntities/parent.entity";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";
import { IsStudentDateOfBirth } from "@common/decorators/student-date-of-birth.decorator";
import { Subject } from "@subjectEntities/subject.entity";
import { Issue } from "@issueEntities/issue.entity";

export class CreateStudentDto {
  @ApiProperty({ example: "john.doe@example.com" })
  @IsNotEmpty({ message: "Email is required" })
  @IsEmail({}, { message: "Invalid email format" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email: string;

  @ApiProperty({ example: "John" })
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

  @ApiProperty({ example: "Doe" })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "State must be a string" })
  @Matches(/^[A-Z]{2}$/, {
    message: "State must be exactly 2 uppercase letters (US state code)",
  })
  @Transform(({ value }) => (value as string)?.trim().toUpperCase())
  state?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "School must be a string" })
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "School can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  school?: string;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber({}, { message: "Grade must be a number" })
  @Min(1, { message: "Grade must be at least 1" })
  @Max(12, { message: "Grade must not exceed 12" })
  @Type(() => Number)
  grade?: number;

  @ApiProperty({ example: "OPTIONAL", enum: Gender, required: false })
  @IsOptional()
  @IsEnum(Gender, {
    message:
      "Gender must be one of the following values: male, female, other, prefer_not_to_say",
  })
  gender?: Gender;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MaxLength(500, { message: "Notes must not exceed 500 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Mobile phone must be a string" })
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
  @IsDateString(
    {},
    { message: "Date of birth must be a valid date in YYYY-MM-DD format" },
  )
  @IsStudentDateOfBirth()
  dateOfBirth?: string;
}

export class UpdateStudentDto {
  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "State must be a string" })
  @Matches(/^[A-Z]{2}$/, {
    message: "State must be exactly 2 uppercase letters (US state code)",
  })
  @Transform(({ value }) => (value as string)?.trim().toUpperCase())
  state?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "School must be a string" })
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "School can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  school?: string;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber({}, { message: "Grade must be a number" })
  @Min(1, { message: "Grade must be at least 1" })
  @Max(12, { message: "Grade must not exceed 12" })
  @Type(() => Number)
  grade?: number;

  @ApiProperty({ example: "OPTIONAL", enum: Gender, required: false })
  @IsOptional()
  @IsEnum(Gender, {
    message:
      "Gender must be one of the following values: male, female, other, prefer_not_to_say",
  })
  gender?: Gender;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MaxLength(500, { message: "Notes must not exceed 500 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Mobile phone must be a string" })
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
  @IsDateString(
    {},
    { message: "Date of birth must be a valid date in YYYY-MM-DD format" },
  )
  @IsStudentDateOfBirth()
  dateOfBirth?: string;

  @ApiProperty({ example: "OPTIONAL", enum: StudentStatus, required: false })
  @IsOptional()
  @IsEnum(StudentStatus, {
    message:
      "Status must be one of the following values: active, inactive, prospective",
  })
  status?: StudentStatus;
}

export class StudentResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "john.doe@example.com" })
  email: string;

  @ApiProperty({ example: "John" })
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
  school?: string;

  @ApiProperty({ example: 10, required: false })
  grade?: number;

  @ApiProperty({ example: "OPTIONAL", enum: Gender, required: false })
  gender?: Gender;

  @ApiProperty({ example: "OPTIONAL", required: false })
  notes?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  homePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  dateOfBirth?: Date;

  @ApiProperty({ example: "OPTIONAL", enum: StudentStatus })
  status: StudentStatus;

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
    type: [Parent],
    example: "OPTIONAL",
    required: false,
  })
  parents?: Parent[];

  @ApiProperty({
    type: [Subject],
    example: "OPTIONAL",
    required: false,
  })
  subjects?: Subject[];

  @ApiProperty({
    type: [Issue],
    example: "OPTIONAL",
    required: false,
  })
  issues?: Issue[];
}

export class StudentWithParentsResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "john.doe@example.com" })
  email: string;

  @ApiProperty({ example: "John" })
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
  school?: string;

  @ApiProperty({ example: 10, required: false })
  grade?: number;

  @ApiProperty({ example: "OPTIONAL", enum: Gender, required: false })
  gender?: Gender;

  @ApiProperty({ example: "OPTIONAL", required: false })
  notes?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  homePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  dateOfBirth?: Date;

  @ApiProperty({ example: "OPTIONAL", enum: StudentStatus })
  status: StudentStatus;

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

  @ApiProperty({ type: [Parent] })
  parents: Parent[];
}

export class StudentQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({ example: "OPTIONAL", enum: StudentStatus, required: false })
  @IsOptional()
  @IsEnum(StudentStatus, {
    message:
      "Status must be one of the following values: active, inactive, prospective",
  })
  status?: StudentStatus;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}
