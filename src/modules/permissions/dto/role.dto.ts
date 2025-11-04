import {
  IsString,
  IsOptional,
  IsUUID,
  Length,
  IsNotEmpty,
} from "class-validator";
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
  @IsString()
  @Length(1, 50)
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
  @IsNotEmpty()
  @IsString()
  @Length(1, 50)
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
  @IsString({ each: true })
  @IsUUID("4", { each: true })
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
  @IsUUID("4")
  userId: string;

  @ApiProperty({
    description: "Role ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID("4")
  roleId: string;
}
