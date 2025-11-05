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

export class CreateUserDto {
  @ApiProperty({ example: "user@example.com" })
  @IsNotEmpty({ message: "Email is required" })
  @IsEmail({}, { message: "Email must be a valid email address" })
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
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
  })
  @IsOptional()
  @IsUUID("4", { message: "Created by must be a valid UUID" })
  createdBy?: string;
}

export class UpdateUserDto {
  @ApiProperty({ example: "user@example.com", required: false })
  @IsOptional()
  @IsEmail({}, { message: "Email must be a valid email address" })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email?: string;

  @ApiProperty({ example: "password123", required: false })
  @IsOptional()
  @IsString({ message: "Password must be a string" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  @MaxLength(100, { message: "Password must not exceed 100 characters" })
  password?: string;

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
    example: "550e8400-e29b-41d4-a716-446655440000",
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
  @MaxLength(255, {
    message: "Username or email must not exceed 255 characters",
  })
  @Transform(({ value }) => (value as string)?.trim())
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
    example: "550e8400-e29b-41d4-a716-446655440000",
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

  @ApiProperty({ example: "1990-01-15", required: false })
  @IsOptional()
  @IsDateString(
    {},
    { message: "Date of birth must be a valid date in YYYY-MM-DD format" },
  )
  dateOfBirth?: string;

  @ApiProperty({ example: "secondary@example.com", required: false })
  @IsOptional()
  @IsEmail({}, { message: "Secondary email must be a valid email address" })
  @MaxLength(255, { message: "Secondary email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  secondaryEmail?: string;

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

  @ApiProperty({ example: "+1234567892", required: false })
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
  @IsString({ message: "High school must be a string" })
  @MinLength(1, {
    message: "High school must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "High school must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  highSchool?: string;

  @ApiProperty({ example: "Harvard University", required: false })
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

  @ApiProperty({ example: "Computer Science", required: false })
  @IsOptional()
  @IsString({ message: "Major must be a string" })
  @MinLength(1, { message: "Major must be at least 1 character when provided" })
  @MaxLength(255, { message: "Major must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  major?: string;

  @ApiProperty({ example: "Mathematics", required: false })
  @IsOptional()
  @IsString({ message: "Minor must be a string" })
  @MinLength(1, { message: "Minor must be at least 1 character when provided" })
  @MaxLength(255, { message: "Minor must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  minor?: string;

  @ApiProperty({ example: "MIT", required: false })
  @IsOptional()
  @IsString({ message: "School must be a string" })
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  school?: string;

  @ApiProperty({ example: "12th Grade", required: false })
  @IsOptional()
  @IsString({ message: "Grade must be a string" })
  @MinLength(1, { message: "Grade must be at least 1 character when provided" })
  @MaxLength(50, { message: "Grade must not exceed 50 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  grade?: string;

  @ApiProperty({ example: 50.0, required: false })
  @IsOptional()
  @IsNumber({}, { message: "Hourly rate must be a number" })
  @Min(0, { message: "Hourly rate must be at least 0" })
  @Max(999999.99, { message: "Hourly rate must not exceed 999999.99" })
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "Student notes here", required: false })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MaxLength(5000, { message: "Notes must not exceed 5000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;
}

export class UpdateUserWithDetailsDto {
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

  @ApiProperty({ example: "1990-01-15", required: false })
  @IsOptional()
  @IsDateString(
    {},
    { message: "Date of birth must be a valid date in YYYY-MM-DD format" },
  )
  dateOfBirth?: string;

  @ApiProperty({ example: "secondary@example.com", required: false })
  @IsOptional()
  @IsEmail({}, { message: "Secondary email must be a valid email address" })
  @MaxLength(255, { message: "Secondary email must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  secondaryEmail?: string;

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

  @ApiProperty({ example: "+1234567892", required: false })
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
  @IsString({ message: "High school must be a string" })
  @MinLength(1, {
    message: "High school must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "High school must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  highSchool?: string;

  @ApiProperty({ example: "Harvard University", required: false })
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

  @ApiProperty({ example: "Computer Science", required: false })
  @IsOptional()
  @IsString({ message: "Major must be a string" })
  @MinLength(1, { message: "Major must be at least 1 character when provided" })
  @MaxLength(255, { message: "Major must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  major?: string;

  @ApiProperty({ example: "Mathematics", required: false })
  @IsOptional()
  @IsString({ message: "Minor must be a string" })
  @MinLength(1, { message: "Minor must be at least 1 character when provided" })
  @MaxLength(255, { message: "Minor must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  minor?: string;

  @ApiProperty({ example: "MIT", required: false })
  @IsOptional()
  @IsString({ message: "School must be a string" })
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  school?: string;

  @ApiProperty({ example: "12th Grade", required: false })
  @IsOptional()
  @IsString({ message: "Grade must be a string" })
  @MinLength(1, { message: "Grade must be at least 1 character when provided" })
  @MaxLength(50, { message: "Grade must not exceed 50 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  grade?: string;

  @ApiProperty({ example: 50.0, required: false })
  @IsOptional()
  @IsNumber({}, { message: "Hourly rate must be a number" })
  @Min(0, { message: "Hourly rate must be at least 0" })
  @Max(999999.99, { message: "Hourly rate must not exceed 999999.99" })
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "Updated student notes", required: false })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MaxLength(5000, { message: "Notes must not exceed 5000 characters" })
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

  @ApiProperty({ example: 0, required: false })
  signInCount?: number;

  @ApiProperty({ example: null, required: false })
  currentSignInAt?: string;

  @ApiProperty({ example: null, required: false })
  lastSignInAt?: string;

  @ApiProperty({ example: null, required: false })
  currentSignInIp?: string;

  @ApiProperty({ example: null, required: false })
  lastSignInIp?: string;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ example: null, required: false })
  createdBy?: string;

  @ApiProperty({ example: null, required: false })
  updatedBy?: string;

  @ApiProperty({ example: null, required: false })
  resetToken?: string;

  @ApiProperty({ example: null, required: false })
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
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
    description: "User ID (required only when JWT token is invalid/expired)",
  })
  @IsOptional()
  @IsString()
  userId?: string;
}
