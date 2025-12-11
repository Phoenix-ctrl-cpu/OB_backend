import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

/**
 * Base response DTO with common metadata fields
 * Eliminates code duplication across response DTOs
 */
export abstract class BaseResponseDto {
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
}

/**
 * Base response DTO with soft delete flag
 */
export abstract class BaseSoftDeleteResponseDto extends BaseResponseDto {
  @ApiProperty({
    description: "Whether the entity is deleted",
    example: false,
  })
  isDeleted: boolean;
}
