import {
  IsString,
  IsEmail,
  IsOptional,
  MinLength,
  IsUUID,
  IsEnum,
  IsDateString,
  IsNumber,
  Min,
  Max,
  IsNotEmpty,
  MaxLength,
  Matches,
} from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { UserType, UserStatus, Gender } from "@common/enums/user.enums";
import { User } from "@userEntities/user.entity";
import { IsStudentDateOfBirth } from "@common/decorators/student-date-of-birth.decorator";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";

export class CreateUserDto {
  @ApiProperty({ example: "user@example.com" })
  @IsNotEmpty({ message: "Email is required" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email: string;

  @ApiProperty({ example: "password123" })
  @IsNotEmpty({ message: "Password is required" })
  @IsString({ message: "Password must be a string" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  @MaxLength(100, { message: "Password must not exceed 100 characters" })
  password: string;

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

  @ApiProperty({
    example: UserType.TUTOR,
    enum: UserType,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserType, {
    message:
      "Type must be one of the following values: Tutor, Admin, Connect, Reader",
  })
  type?: UserType;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  @IsUUID("4", { message: "Created by must be a valid UUID" })
  createdBy?: string;
}

export class UpdateUserDto {
  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Password must be a string" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  @MaxLength(100, { message: "Password must not exceed 100 characters" })
  password?: string;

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

  @ApiProperty({
    example: UserType.TUTOR,
    enum: UserType,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserType, {
    message:
      "Type must be one of the following values: tutor, admin, student, parent",
  })
  type?: UserType;

  @ApiProperty({
    example: UserStatus.ACTIVE,
    enum: UserStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserStatus, {
    message: "Status must be one of the following values: active, inactive",
  })
  status?: UserStatus;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  @IsUUID("4", { message: "Updated by must be a valid UUID" })
  updatedBy?: string;
}

export class LoginDto {
  @ApiProperty({ example: "user@example.com" })
  @IsNotEmpty({ message: "Username or email is required" })
  @IsString({ message: "Username or email must be a string" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, {
    message: "Username or email must not exceed 255 characters",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  usernameOrEmail: string;

  @ApiProperty({ example: "password123" })
  @IsNotEmpty({ message: "Password is required" })
  @IsString({ message: "Password must be a string" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  @MaxLength(100, { message: "Password must not exceed 100 characters" })
  password: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: "oldpassword123" })
  @IsNotEmpty({ message: "Old password is required" })
  @IsString({ message: "Old password must be a string" })
  @MinLength(6, { message: "Old password must be at least 6 characters" })
  @MaxLength(100, { message: "Old password must not exceed 100 characters" })
  oldPassword: string;

  @ApiProperty({ example: "newpassword123" })
  @IsNotEmpty({ message: "New password is required" })
  @IsString({ message: "New password must be a string" })
  @MinLength(6, { message: "New password must be at least 6 characters" })
  @MaxLength(100, { message: "New password must not exceed 100 characters" })
  newPassword: string;
}

export class AdminResetPasswordDto {
  @ApiProperty({ example: "newpassword123" })
  @IsNotEmpty({ message: "New password is required" })
  @IsString({ message: "New password must be a string" })
  @MinLength(6, { message: "New password must be at least 6 characters" })
  @MaxLength(100, { message: "New password must not exceed 100 characters" })
  newPassword: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "ID of the user whose password is being reset",
  })
  @IsNotEmpty({ message: "User ID is required" })
  @IsUUID("4", { message: "User ID must be a valid UUID" })
  userId: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: "user@example.com" })
  @IsNotEmpty({ message: "Email is required" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email: string;
}

export class UpdatePasswordDto {
  @ApiProperty({ example: "reset-token-here" })
  @IsNotEmpty({ message: "Reset token is required" })
  @IsString({ message: "Reset token must be a string" })
  @MaxLength(255, { message: "Reset token must not exceed 255 characters" })
  resetToken: string;

  @ApiProperty({ example: "newpassword123" })
  @IsNotEmpty({ message: "New password is required" })
  @IsString({ message: "New password must be a string" })
  @MinLength(6, { message: "New password must be at least 6 characters" })
  @MaxLength(100, { message: "New password must not exceed 100 characters" })
  newPassword: string;
}

export class UserStatusDto {
  @ApiProperty({ example: true })
  @IsOptional()
  isActive?: boolean;
}

export class UpdateUserStatusDto {
  @ApiProperty({
    example: UserStatus.ACTIVE,
    enum: UserStatus,
  })
  @IsNotEmpty({ message: "Status is required" })
  @IsEnum(UserStatus, {
    message: "Status must be one of the following values: active, inactive",
  })
  status: UserStatus;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
  })
  @IsOptional()
  @IsUUID("4", { message: "Updated by must be a valid UUID" })
  updatedBy?: string;
}

export class TrackLoginDto {
  @ApiProperty({ example: "192.168.1.1" })
  @IsNotEmpty({ message: "IP address is required" })
  @IsString({ message: "IP address must be a string" })
  @MaxLength(50, { message: "IP address must not exceed 50 characters" })
  ipAddress: string;
}

export class CreateUserWithDetailsDto {
  // User fields
  @ApiProperty({ example: "user@example.com" })
  @IsNotEmpty({ message: "Email is required" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email: string;

  @ApiProperty({ example: "password123" })
  @IsNotEmpty({ message: "Password is required" })
  @IsString({ message: "Password must be a string" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  @MaxLength(15, { message: "Password must not exceed 15 characters" })
  password: string;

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

  @ApiProperty({
    example: UserType.TUTOR,
    enum: UserType,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserType, {
    message:
      "Type must be one of the following values: tutor, admin, student, parent",
  })
  type?: UserType;

  // User Details fields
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
  @IsStudentDateOfBirth()
  dateOfBirth?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsEmail({}, { message: "Secondary email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Secondary email must be in a valid format",
  })
  @MaxLength(255, { message: "Secondary email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  secondaryEmail?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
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
  @IsString({ message: "High school must be a string" })
  @MinLength(1, {
    message: "High school must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "High school must not exceed 255 characters" })
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "High school can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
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
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "Undergrad university can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  undergradUniversity?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Major must be a string" })
  @MinLength(1, { message: "Major must be at least 1 character when provided" })
  @MaxLength(255, { message: "Major must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  major?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Minor must be a string" })
  @MinLength(1, { message: "Minor must be at least 1 character when provided" })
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
  @Max(20, { message: "Grade must not exceed 20" })
  @Type(() => Number)
  grade?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNumber({}, { message: "Hourly rate must be a number" })
  @Min(0, { message: "Hourly rate must be at least 0" })
  @Max(10000, { message: "Hourly rate must not exceed 10000" })
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MaxLength(500, { message: "Notes must not exceed 500 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;
}

export class UpdateUserWithDetailsDto {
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

  @ApiProperty({
    example: UserType.TUTOR,
    enum: UserType,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserType, {
    message: "Type must be a valid user type",
  })
  type?: UserType;

  // User Details fields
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
  @IsStudentDateOfBirth()
  dateOfBirth?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsEmail({}, { message: "Secondary email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Secondary email must be in a valid format",
  })
  @MaxLength(255, { message: "Secondary email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  secondaryEmail?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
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
  @IsString({ message: "High school must be a string" })
  @MinLength(1, {
    message: "High school must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "High school must not exceed 255 characters" })
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "High school can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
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
  @Matches(/^[A-Za-z0-9 .,'&\-]+(?: [A-Za-z0-9 .,'&\-]+)*$/, {
    message:
      "Undergrad university can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  undergradUniversity?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Major must be a string" })
  @MinLength(1, { message: "Major must be at least 1 character when provided" })
  @MaxLength(255, { message: "Major must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  major?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Minor must be a string" })
  @MinLength(1, { message: "Minor must be at least 1 character when provided" })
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

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsNumber({}, { message: "Hourly rate must be a number" })
  @Min(0, { message: "Hourly rate must be at least 0" })
  @Max(999999.99, { message: "Hourly rate must not exceed 999999.99" })
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MaxLength(500, { message: "Notes must not exceed 500 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;
}

export class UserGuardDto {
  @ApiProperty({ example: "96670331-226f-42dc-91f7-644d02039487" })
  @IsUUID()
  sub: string;

  @IsString()
  email: string;

  @ApiProperty({ example: 1758028437 })
  @IsNumber()
  iat: number;

  @ApiProperty({ example: 1758114837 })
  @IsNumber()
  exp: number;
}

export class UserResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "user@example.com" })
  email: string;

  @ApiProperty({ example: "John" })
  firstName: string;

  @ApiProperty({ example: "Doe" })
  lastName: string;

  @ApiProperty({
    example: UserType.TUTOR,
    enum: UserType,
    required: false,
  })
  type?: UserType;

  @ApiProperty({
    example: UserStatus.ACTIVE,
    enum: UserStatus,
    required: false,
  })
  status?: UserStatus;

  @ApiProperty({ example: "OPTIONAL", required: false })
  signInCount?: number;

  @ApiProperty({ example: "OPTIONAL", required: false })
  currentSignInAt?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  lastSignInAt?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  currentSignInIp?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  lastSignInIp?: string;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ example: "OPTIONAL", required: false })
  createdBy?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  updatedBy?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  resetToken?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  resetTokenExpiry?: string;

  @ApiProperty({ example: "2024-01-01T00:00:00.000Z" })
  createdAt: string;

  @ApiProperty({ example: "2024-01-01T00:00:00.000Z" })
  updatedAt: string;
}

export const mapUserToResponseDto = (user: User) => {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    type: user.type,
    status: user.status,
    // signInCount: user.signInCount,
    currentSignInAt: user.currentSignInAt?.toISOString() || null,
    lastSignInAt: user.lastSignInAt?.toISOString() || null,
    currentSignInIp: user.currentSignInIp,
    lastSignInIp: user.lastSignInIp,
    isDeleted: user.isDeleted,
    createdBy: user.createdBy,
    updatedBy: user.updatedBy,
    resetToken: user.resetToken,
    resetTokenExpiry: user.resetTokenExpiry?.toISOString() || null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
};

export const mapPaginatedUsersToResponseDto = (paginatedData: {
  data: User[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}) => {
  return {
    data: paginatedData.data.map(mapUserToResponseDto),
    page: paginatedData.page,
    limit: paginatedData.limit,
    total: paginatedData.total,
    totalPages: paginatedData.totalPages,
    hasNext: paginatedData.hasNext,
    hasPrev: paginatedData.hasPrev,
  };
};

export class LogoutDto {
  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "User ID (required only when JWT token is invalid/expired)",
  })
  @IsOptional()
  @IsString()
  userId?: string;
}

// Tutor Query DTO with filters
export class TutorQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Filter tutors by status",
    enum: UserStatus,
  })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;
}
