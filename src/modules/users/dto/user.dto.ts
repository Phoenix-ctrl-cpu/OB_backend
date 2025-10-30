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
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { UserType, UserStatus, Gender } from "../../../common/enums/user.enums";
import { User } from "@userEntities/user.entity";

export class CreateUserDto {
  @ApiProperty({ example: "user@example.com" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  email: string;

  @ApiProperty({ example: "password123" })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: "John" })
  @IsString()
  firstName: string;

  @ApiProperty({ example: "Doe" })
  @IsString()
  lastName: string;

  @ApiProperty({
    example: UserType.TUTOR,
    enum: UserType,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserType)
  type?: UserType;

  @ApiProperty({ example: "creator-uuid-here", required: false })
  @IsOptional()
  @IsUUID()
  createdBy?: string;
}

export class UpdateUserDto {
  @ApiProperty({ example: "user@example.com", required: false })
  @IsEmail({}, { message: "Email must be a valid email address" })
  @IsOptional()
  email?: string;

  @ApiProperty({ example: "password123", required: false })
  @IsString()
  @IsOptional()
  @MinLength(6)
  password?: string;

  @ApiProperty({ example: "John", required: false })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ example: "Doe", required: false })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({
    example: UserType.TUTOR,
    enum: UserType,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserType)
  type?: UserType;

  @ApiProperty({
    example: UserStatus.ACTIVE,
    enum: UserStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiProperty({ example: "updater-uuid-here", required: false })
  @IsOptional()
  @IsUUID()
  updatedBy?: string;
}

export class LoginDto {
  @ApiProperty({ example: "user@example.com" })
  @IsString()
  usernameOrEmail: string;

  @ApiProperty({ example: "password123" })
  @IsString()
  password: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: "oldpassword123" })
  @IsString()
  oldPassword: string;

  @ApiProperty({ example: "newpassword123" })
  @IsString()
  @MinLength(6)
  newPassword: string;
}

export class AdminResetPasswordDto {
  @ApiProperty({ example: "newpassword123" })
  @IsString()
  @MinLength(6)
  newPassword: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "ID of the user whose password is being reset",
  })
  @IsUUID()
  userId: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: "user@example.com" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  email: string;
}

export class UpdatePasswordDto {
  @ApiProperty({ example: "reset-token-here" })
  @IsString()
  resetToken: string;

  @ApiProperty({ example: "newpassword123" })
  @IsString()
  @MinLength(6)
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
  @IsEnum(UserStatus)
  status: UserStatus;

  @ApiProperty({ example: "updater-uuid-here", required: false })
  @IsOptional()
  @IsUUID()
  updatedBy?: string;
}

export class TrackLoginDto {
  @ApiProperty({ example: "192.168.1.1" })
  @IsString()
  ipAddress: string;
}

export class CreateUserWithDetailsDto {
  // User fields
  @ApiProperty({ example: "user@example.com" })
  @IsEmail({}, { message: "Email must be a valid email address" })
  email: string;

  @ApiProperty({ example: "password123" })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: "John" })
  @IsString()
  firstName: string;

  @ApiProperty({ example: "Doe" })
  @IsString()
  lastName: string;

  @ApiProperty({
    example: UserType.TUTOR,
    enum: UserType,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserType)
  type?: UserType;

  // User Details fields
  @ApiProperty({
    example: Gender.MALE,
    enum: Gender,
    required: false,
  })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({ example: "1990-01-15", required: false })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({ example: "secondary@example.com", required: false })
  @IsOptional()
  @IsEmail({}, { message: "Email must be a valid email address" })
  secondaryEmail?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  @IsOptional()
  @IsString()
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  @IsOptional()
  @IsString()
  homePhone?: string;

  @ApiProperty({ example: "+1234567892", required: false })
  @IsOptional()
  @IsString()
  workPhone?: string;

  @ApiProperty({ example: "123 Main St", required: false })
  @IsOptional()
  @IsString()
  street?: string;

  @ApiProperty({ example: "New York", required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ example: "NY", required: false })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({ example: "10001", required: false })
  @IsOptional()
  @IsString()
  zip?: string;

  @ApiProperty({ example: "Lincoln High School", required: false })
  @IsOptional()
  @IsString()
  highSchool?: string;

  @ApiProperty({ example: "Harvard University", required: false })
  @IsOptional()
  @IsString()
  undergradUniversity?: string;

  @ApiProperty({ example: "Computer Science", required: false })
  @IsOptional()
  @IsString()
  major?: string;

  @ApiProperty({ example: "Mathematics", required: false })
  @IsOptional()
  @IsString()
  minor?: string;

  @ApiProperty({ example: "MIT", required: false })
  @IsOptional()
  @IsString()
  school?: string;

  @ApiProperty({ example: "12th Grade", required: false })
  @IsOptional()
  @IsString()
  grade?: string;

  @ApiProperty({ example: 50.0, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999999.99)
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "Student notes here", required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateUserWithDetailsDto {
  @ApiProperty({ example: "John", required: false })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ example: "Doe", required: false })
  @IsString()
  @IsOptional()
  lastName?: string;

  // User Details fields
  @ApiProperty({
    example: Gender.MALE,
    enum: Gender,
    required: false,
  })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({ example: "1990-01-15", required: false })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({ example: "secondary@example.com", required: false })
  @IsOptional()
  @IsEmail({}, { message: "Email must be a valid email address" })
  secondaryEmail?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  @IsOptional()
  @IsString()
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  @IsOptional()
  @IsString()
  homePhone?: string;

  @ApiProperty({ example: "+1234567892", required: false })
  @IsOptional()
  @IsString()
  workPhone?: string;

  @ApiProperty({ example: "123 Main St", required: false })
  @IsOptional()
  @IsString()
  street?: string;

  @ApiProperty({ example: "New York", required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ example: "NY", required: false })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({ example: "10001", required: false })
  @IsOptional()
  @IsString()
  zip?: string;

  @ApiProperty({ example: "Lincoln High School", required: false })
  @IsOptional()
  @IsString()
  highSchool?: string;

  @ApiProperty({ example: "Harvard University", required: false })
  @IsOptional()
  @IsString()
  undergradUniversity?: string;

  @ApiProperty({ example: "Computer Science", required: false })
  @IsOptional()
  @IsString()
  major?: string;

  @ApiProperty({ example: "Mathematics", required: false })
  @IsOptional()
  @IsString()
  minor?: string;

  @ApiProperty({ example: "MIT", required: false })
  @IsOptional()
  @IsString()
  school?: string;

  @ApiProperty({ example: "12th Grade", required: false })
  @IsOptional()
  @IsString()
  grade?: string;

  @ApiProperty({ example: 50.0, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999999.99)
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "Updated student notes", required: false })
  @IsOptional()
  @IsString()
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
