import { ApiProperty } from "@nestjs/swagger";

/**
 * Base class with common person response fields shared between Student and Parent response DTOs
 * Extend this class to avoid duplication of common fields
 */
export class BasePersonResponseDto {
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
  mobilePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  homePhone?: string;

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
}
