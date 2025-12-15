import {
  IsString,
  IsEmail,
  IsOptional,
  MinLength,
  IsUUID,
  IsEnum,
  IsNumber,
  IsNotEmpty,
  MaxLength,
  Matches,
} from "class-validator";
import { Transform, Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { UserType, UserStatus } from "@common/enums/user.enums";
import { User } from "@userEntities/user.entity";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";
// src/modules/users/dto/user.dto.ts
import { BaseUserDetailsDto } from "../../user-details/dto/user-details.dto";
import { BaseNameFieldsDto } from "./base-person-fields.dto";
import { IsPersonName } from "@common/decorators/person-name.decorator";

// Base class with common user fields to avoid duplication
export class BaseUserFieldsDto extends BaseNameFieldsDto {
  @ApiProperty({ example: "user@example.com" })
  @IsOptional()
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email?: string;

  @ApiProperty({ example: "password123" })
  @IsOptional()
  @IsString({ message: "Password must be a string" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  @MaxLength(100, { message: "Password must not exceed 100 characters" })
  password?: string;
}

export class CreateUserDto extends BaseUserFieldsDto {
  @ApiProperty({ example: "user@example.com" })
  @IsNotEmpty({ message: "Email is required" })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email: string;

  @IsNotEmpty({ message: "Password is required" })
  @ApiProperty({ example: "password123" })
  password: string;

  @IsNotEmpty({ message: "First name is required" })
  @ApiProperty({ example: "John" })
  firstName: string;

  @IsNotEmpty({ message: "Last name is required" })
  @ApiProperty({ example: "Doe" })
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

export class UpdateUserDto extends BaseUserFieldsDto {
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
  @MaxLength(255, {
    message: "Username or email must not exceed 255 characters",
  })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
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

// Base class with common user with details fields to avoid duplication
// All fields are inherited from BaseUserDetailsDto, so no duplicate definitions needed
export class BaseUserWithDetailsFieldsDto extends BaseUserDetailsDto {
  // All fields are inherited from BaseUserDetailsDto
}

export class CreateUserWithDetailsDto extends BaseUserWithDetailsFieldsDto {
  // User fields
  @ApiProperty({ example: "user@example.com" })
  @IsNotEmpty({ message: "Email is required" })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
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
  @IsPersonName({
    message:
      "First name must start with a letter and can only contain letters, spaces, backticks, and apostrophes (2-50 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  firstName: string;

  @ApiProperty({ example: "Doe" })
  @IsNotEmpty({ message: "Last name is required" })
  @IsString({ message: "Last name must be a string" })
  @MinLength(2, { message: "Last name must be at least 2 characters" })
  @MaxLength(50, { message: "Last name must not exceed 50 characters" })
  @IsPersonName({
    message:
      "Last name must start with a letter and can only contain letters, spaces, backticks, and apostrophes (2-50 characters)",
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

  @ApiProperty({ example: "10", required: false })
  @IsOptional()
  @IsString({ message: "Grade must be a string" })
  @Type(() => String)
  grade?: string;
}

export class UpdateUserWithDetailsDto extends BaseUserWithDetailsFieldsDto {
  @ApiProperty({ example: "user@example.com", required: false })
  @IsOptional()
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "First name must be a string" })
  @MinLength(2, { message: "First name must be at least 2 characters" })
  @MaxLength(50, { message: "First name must not exceed 50 characters" })
  @IsPersonName({
    message:
      "First name must start with a letter and can only contain letters, spaces, backticks, and apostrophes (2-50 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  firstName?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Last name must be a string" })
  @MinLength(2, { message: "Last name must be at least 2 characters" })
  @MaxLength(50, { message: "Last name must not exceed 50 characters" })
  @IsPersonName({
    message:
      "Last name must start with a letter and can only contain letters, spaces, backticks, and apostrophes (2-50 characters)",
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

  @ApiProperty({ example: "10", required: false })
  @IsOptional()
  @IsString({ message: "Grade must be a string" })
  @Type(() => String)
  grade?: string;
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
