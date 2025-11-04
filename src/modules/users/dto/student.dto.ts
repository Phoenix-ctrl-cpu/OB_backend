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
} from "class-validator";
import { Transform } from "class-transformer";
import { Gender } from "@common/enums/user.enums";
import { StudentStatus } from "@common/enums/student.enum";
import { Parent } from "@userEntities/parent.entity";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";

export class CreateStudentDto {
  @ApiProperty({ example: "john.doe@example.com" })
  @IsNotEmpty({ message: "Email is required" })
  @IsEmail({}, { message: "Invalid email format" })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email: string;

  @ApiProperty({ example: "John" })
  @IsNotEmpty({ message: "First name is required" })
  @IsString({ message: "First name must be a string" })
  @MinLength(1, { message: "First name must be at least 1 character" })
  @MaxLength(100, { message: "First name must not exceed 100 characters" })
  @Matches(/^[a-zA-Z\s\-']+$/, {
    message:
      "First name can only contain letters, spaces, hyphens, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  firstName: string;

  @ApiProperty({ example: "Doe" })
  @IsNotEmpty({ message: "Last name is required" })
  @IsString({ message: "Last name must be a string" })
  @MinLength(1, { message: "Last name must be at least 1 character" })
  @MaxLength(100, { message: "Last name must not exceed 100 characters" })
  @Matches(/^[a-zA-Z\s\-']+$/, {
    message:
      "Last name can only contain letters, spaces, hyphens, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  lastName: string;

  @ApiProperty({ example: "123 Main St", required: false })
  @IsOptional()
  @IsString({ message: "Street must be a string" })
  @MinLength(1, {
    message: "Street must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "Street must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  street?: string;

  @ApiProperty({ example: "New York", required: false })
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

  @ApiProperty({ example: "NY", required: false })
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

  @ApiProperty({ example: "10001", required: false })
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

  @ApiProperty({ example: "Lincoln High School", required: false })
  @IsOptional()
  @IsString({ message: "School must be a string" })
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  school?: string;

  @ApiProperty({ example: "10th Grade", required: false })
  @IsOptional()
  @IsString({ message: "Grade must be a string" })
  @MinLength(1, { message: "Grade must be at least 1 character when provided" })
  @MaxLength(50, { message: "Grade must not exceed 50 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  grade?: string;

  @ApiProperty({ example: "male", enum: Gender, required: false })
  @IsOptional()
  @IsEnum(Gender, {
    message:
      "Gender must be one of the following values: male, female, other, prefer_not_to_say",
  })
  gender?: Gender;

  @ApiProperty({ example: "Student notes", required: false })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MaxLength(5000, { message: "Notes must not exceed 5000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;

  @ApiProperty({ example: "+1234567890", required: false })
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

  @ApiProperty({ example: "+1234567891", required: false })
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

  @ApiProperty({ example: "2000-01-01", required: false })
  @IsOptional()
  @IsDateString(
    {},
    { message: "Date of birth must be a valid date in YYYY-MM-DD format" },
  )
  dateOfBirth?: string;
}

export class UpdateStudentDto {
  @ApiProperty({ example: "John", required: false })
  @IsOptional()
  @IsString({ message: "First name must be a string" })
  @MinLength(1, { message: "First name must be at least 1 character" })
  @MaxLength(100, { message: "First name must not exceed 100 characters" })
  @Matches(/^[a-zA-Z\s\-']+$/, {
    message:
      "First name can only contain letters, spaces, hyphens, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  firstName?: string;

  @ApiProperty({ example: "Doe", required: false })
  @IsOptional()
  @IsString({ message: "Last name must be a string" })
  @MinLength(1, { message: "Last name must be at least 1 character" })
  @MaxLength(100, { message: "Last name must not exceed 100 characters" })
  @Matches(/^[a-zA-Z\s\-']+$/, {
    message:
      "Last name can only contain letters, spaces, hyphens, and apostrophes",
  })
  @Transform(({ value }) => (value as string)?.trim())
  lastName?: string;

  @ApiProperty({ example: "123 Main St", required: false })
  @IsOptional()
  @IsString({ message: "Street must be a string" })
  @MinLength(1, {
    message: "Street must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "Street must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  street?: string;

  @ApiProperty({ example: "New York", required: false })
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

  @ApiProperty({ example: "NY", required: false })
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

  @ApiProperty({ example: "10001", required: false })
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

  @ApiProperty({ example: "Lincoln High School", required: false })
  @IsOptional()
  @IsString({ message: "School must be a string" })
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  school?: string;

  @ApiProperty({ example: "10th Grade", required: false })
  @IsOptional()
  @IsString({ message: "Grade must be a string" })
  @MinLength(1, { message: "Grade must be at least 1 character when provided" })
  @MaxLength(50, { message: "Grade must not exceed 50 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  grade?: string;

  @ApiProperty({ example: "male", enum: Gender, required: false })
  @IsOptional()
  @IsEnum(Gender, {
    message:
      "Gender must be one of the following values: male, female, other, prefer_not_to_say",
  })
  gender?: Gender;

  @ApiProperty({ example: "Student notes", required: false })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MaxLength(5000, { message: "Notes must not exceed 5000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;

  @ApiProperty({ example: "+1234567890", required: false })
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

  @ApiProperty({ example: "+1234567891", required: false })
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

  @ApiProperty({ example: "2000-01-01", required: false })
  @IsOptional()
  @IsDateString(
    {},
    { message: "Date of birth must be a valid date in YYYY-MM-DD format" },
  )
  dateOfBirth?: string;

  @ApiProperty({ example: "active", enum: StudentStatus, required: false })
  @IsOptional()
  @IsEnum(StudentStatus, {
    message:
      "Status must be one of the following values: active, inactive, graduated, withdrawn",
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

  @ApiProperty({ example: "123 Main St", required: false })
  street?: string;

  @ApiProperty({ example: "New York", required: false })
  city?: string;

  @ApiProperty({ example: "NY", required: false })
  state?: string;

  @ApiProperty({ example: "10001", required: false })
  zip?: string;

  @ApiProperty({ example: "Lincoln High School", required: false })
  school?: string;

  @ApiProperty({ example: "10th Grade", required: false })
  grade?: string;

  @ApiProperty({ example: "male", enum: Gender, required: false })
  gender?: Gender;

  @ApiProperty({ example: "Student notes", required: false })
  notes?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  homePhone?: string;

  @ApiProperty({ example: "2000-01-01", required: false })
  dateOfBirth?: Date;

  @ApiProperty({ example: "active", enum: StudentStatus })
  status: StudentStatus;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  updatedAt: Date;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440002",
    required: false,
  })
  createdBy?: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440003",
    required: false,
  })
  updatedBy?: string;

  @ApiProperty({ type: [Parent], required: false })
  parents?: Parent[];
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

  @ApiProperty({ example: "123 Main St", required: false })
  street?: string;

  @ApiProperty({ example: "New York", required: false })
  city?: string;

  @ApiProperty({ example: "NY", required: false })
  state?: string;

  @ApiProperty({ example: "10001", required: false })
  zip?: string;

  @ApiProperty({ example: "Lincoln High School", required: false })
  school?: string;

  @ApiProperty({ example: "10th Grade", required: false })
  grade?: string;

  @ApiProperty({ example: "male", enum: Gender, required: false })
  gender?: Gender;

  @ApiProperty({ example: "Student notes", required: false })
  notes?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  homePhone?: string;

  @ApiProperty({ example: "2000-01-01", required: false })
  dateOfBirth?: Date;

  @ApiProperty({ example: "active", enum: StudentStatus })
  status: StudentStatus;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  updatedAt: Date;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440002",
    required: false,
  })
  createdBy?: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440003",
    required: false,
  })
  updatedBy?: string;

  @ApiProperty({ type: [Parent] })
  parents: Parent[];
}

export class StudentQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({ example: "active", enum: StudentStatus, required: false })
  @IsOptional()
  @IsEnum(StudentStatus)
  status?: StudentStatus;

  @ApiProperty({ example: "2025-01-01", required: false })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({ example: "2025-12-31", required: false })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}
