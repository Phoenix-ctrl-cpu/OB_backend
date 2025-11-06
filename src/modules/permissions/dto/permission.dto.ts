import {
  IsString,
  IsOptional,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Matches,
} from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { RoleResponseDto } from "./role.dto";

/**
 * DTO for creating a new permission
 */
export class CreatePermissionDto {
  @ApiProperty({
    description: "Permission name",
    example: "create_assignment",
    maxLength: 100,
  })
  @IsNotEmpty({ message: "Permission name is required" })
  @IsString({ message: "Permission name must be a string" })
  @MinLength(2, { message: "Permission name must be at least 2 characters" })
  @MaxLength(100, { message: "Permission name must not exceed 100 characters" })
  @Matches(/^[a-zA-Z0-9_\-:]+$/, {
    message:
      "Permission name can only contain letters, numbers, underscores, hyphens, and colons",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  name: string;
}

/**
 * DTO for updating a permission
 */
export class UpdatePermissionDto {
  @ApiPropertyOptional({
    description: "Permission name",
    example: "create_assignment",
    maxLength: 100,
  })
  @IsOptional()
  @IsNotEmpty({ message: "Permission name cannot be empty" })
  @IsString({ message: "Permission name must be a string" })
  @MinLength(2, { message: "Permission name must be at least 2 characters" })
  @MaxLength(100, { message: "Permission name must not exceed 100 characters" })
  @Matches(/^[a-zA-Z0-9_\-:]+$/, {
    message:
      "Permission name can only contain letters, numbers, underscores, hyphens, and colons",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  name?: string;
}

/**
 * DTO for permission response
 */
export class PermissionResponseDto {
  @ApiProperty({
    description: "Permission ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Permission name",
    example: "create_assignment",
  })
  name: string;

  @ApiProperty({
    description: "Creation timestamp",
    example: "2023-01-01T00:00:00.000Z",
  })
  createdAt: Date;

  @ApiProperty({
    description: "Last update timestamp",
    example: "2023-01-01T00:00:00.000Z",
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: "Created by user ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  createdBy?: string;

  @ApiPropertyOptional({
    description: "Updated by user ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  updatedBy?: string;

  @ApiProperty({
    description: "Whether the permission is deleted",
    example: false,
  })
  isDeleted: boolean;
}

/**
 * DTO for role permission response
 */
export class RolePermissionResponseDto {
  @ApiProperty({
    description: "Role permission ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Role ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  roleId: string;

  @ApiProperty({
    description: "Permission ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  permissionId: string;

  @ApiProperty({
    description: "Creation timestamp",
    example: "2023-01-01T00:00:00.000Z",
  })
  createdAt: Date;

  @ApiProperty({
    description: "Last update timestamp",
    example: "2023-01-01T00:00:00.000Z",
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: "Created by user ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  createdBy?: string;

  @ApiPropertyOptional({
    description: "Updated by user ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  updatedBy?: string;

  @ApiPropertyOptional({
    description: "Permission details",
    type: PermissionResponseDto,
  })
  permission?: PermissionResponseDto;
}

/**
 * DTO for user role response
 */
export class UserRoleResponseDto {
  @ApiProperty({
    description: "User role ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  userId: string;

  @ApiProperty({
    description: "Role ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  roleId: string;

  @ApiProperty({
    description: "Creation timestamp",
    example: "2023-01-01T00:00:00.000Z",
  })
  createdAt: Date;

  @ApiProperty({
    description: "Last update timestamp",
    example: "2023-01-01T00:00:00.000Z",
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: "Created by user ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  createdBy?: string;

  @ApiPropertyOptional({
    description: "Updated by user ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  updatedBy?: string;

  @ApiPropertyOptional({
    description: "Role details",
    type: RoleResponseDto,
  })
  role?: RoleResponseDto;
}
