import {
  IsString,
  IsOptional,
  IsUUID,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Matches,
} from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

/**
 * DTO for creating a new role
 */
export class CreateRoleDto {
  @ApiProperty({
    description: "Role name",
    example: "admin",
    maxLength: 50,
  })
  @IsNotEmpty({ message: "Role name is required" })
  @IsString({ message: "Role name must be a string" })
  @MinLength(2, { message: "Role name must be at least 2 characters" })
  @MaxLength(50, { message: "Role name must not exceed 50 characters" })
  @Matches(/^[a-zA-Z0-9_\-]+$/, {
    message:
      "Role name can only contain letters, numbers, underscores, and hyphens",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  name: string;
}

/**
 * DTO for updating a role
 */
export class UpdateRoleDto {
  @ApiPropertyOptional({
    description: "Role name",
    example: "admin",
    maxLength: 50,
  })
  @IsOptional()
  @IsNotEmpty({ message: "Role name cannot be empty" })
  @IsString({ message: "Role name must be a string" })
  @MinLength(2, { message: "Role name must be at least 2 characters" })
  @MaxLength(50, { message: "Role name must not exceed 50 characters" })
  @Matches(/^[a-zA-Z0-9_\-\s]+$/, {
    message:
      "Role name can only contain letters, numbers, underscores, space, and hyphens",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  name?: string;
}

/**
 * DTO for role response
 */
export class RoleResponseDto {
  @ApiProperty({
    description: "Role ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Role name",
    example: "admin",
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
    description: "Whether the role is deleted",
    example: false,
  })
  isDeleted: boolean;
}

/**
 * DTO for assigning permissions to a role
 */
export class AssignPermissionsToRoleDto {
  @ApiProperty({
    description: "Array of permission IDs to assign",
    example: [
      "123e4567-e89b-12d3-a456-426614174000",
      "123e4567-e89b-12d3-a456-426614174001",
    ],
    type: [String],
  })
  @IsNotEmpty({ message: "Permission IDs are required" })
  @IsString({
    each: true,
    message: "Each permission ID must be a string",
  })
  @IsUUID("4", {
    each: true,
    message: "Each permission ID must be a valid UUID",
  })
  permissionIds: string[];
}

/**
 * DTO for assigning role to user
 */
export class AssignRoleToUserDto {
  @ApiProperty({
    description: "User ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsNotEmpty({ message: "User ID is required" })
  @IsUUID("4", { message: "User ID must be a valid UUID" })
  userId: string;

  @ApiProperty({
    description: "Role ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsNotEmpty({ message: "Role ID is required" })
  @IsUUID("4", { message: "Role ID must be a valid UUID" })
  roleId: string;
}
