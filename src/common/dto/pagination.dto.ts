import { ApiProperty } from "@nestjs/swagger";
import {
  IsNumber,
  IsOptional,
  Max,
  Min,
  IsString,
  IsEnum,
  IsDateString,
  Matches,
} from "class-validator";
import { Type } from "class-transformer";
import { PaginationConfig } from "@common/config/pagination.config";
import { UserType, UserStatus } from "@common/enums/user.enums";

// Allowed user types for filtering (excludes admin for security)
export const ALLOWED_USER_TYPES = [
  UserType.READER,
  UserType.CONNECT,
  UserType.TUTOR,
] as const;

export class PaginatedResponseDto<T> {
  @ApiProperty({ description: "Array of items" })
  data: T[];

  @ApiProperty({ example: 1, description: "Current page number" })
  page: number;

  @ApiProperty({ example: 10, description: "Number of items per page" })
  limit: number;

  @ApiProperty({ example: 25, description: "Total number of items" })
  total: number;

  @ApiProperty({ example: 3, description: "Total number of pages" })
  totalPages: number;

  @ApiProperty({ example: true, description: "Whether there is a next page" })
  hasNext: boolean;

  @ApiProperty({
    example: false,
    description: "Whether there is a previous page",
  })
  hasPrev: boolean;
}

export class BasePaginationDto {
  @ApiProperty({
    example: PaginationConfig.DEFAULT_PAGE,
    required: false,
    description: "Page number (1-based)",
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number = PaginationConfig.DEFAULT_PAGE;

  @ApiProperty({
    example: PaginationConfig.DEFAULT_LIMIT,
    required: false,
    description: "Number of items per page",
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(PaginationConfig.MAX_LIMIT)
  @Type(() => Number)
  limit?: number = PaginationConfig.DEFAULT_LIMIT;

  @ApiProperty({
    example: PaginationConfig.DEFAULT_SORT_BY,
    required: false,
    description: "Field to sort by",
  })
  @IsOptional()
  @IsString()
  sortBy?: string = PaginationConfig.DEFAULT_SORT_BY;

  @ApiProperty({
    example: PaginationConfig.DEFAULT_SORT_ORDER,
    required: false,
    description: "Sort order (ASC or DESC)",
  })
  @IsOptional()
  @IsString()
  @IsEnum(["ASC", "DESC"])
  sortOrder?: "ASC" | "DESC" = PaginationConfig.DEFAULT_SORT_ORDER;
}

// Generic search pagination DTO that includes search functionality
export class BaseSearchPaginationDto extends BasePaginationDto {
  @ApiProperty({
    example: "",
    required: false,
    description: "Search parameter for filtering results",
  })
  @IsOptional()
  @IsString()
  searchParam?: string;
}

// Enhanced pagination DTO for users with additional filters
export class UserSearchPaginationDto extends BaseSearchPaginationDto {
  @ApiProperty({
    example: "tutor",
    required: false,
    description: "Filter users by type (admin users are excluded for security)",
    enum: ALLOWED_USER_TYPES,
  })
  @IsOptional()
  @IsEnum(ALLOWED_USER_TYPES)
  type?: UserType;

  @ApiProperty({
    example: "active",
    required: false,
    description: "Filter users by status",
    enum: UserStatus,
  })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiProperty({
    example: "2023-01-01",
    required: false,
    description: "Filter users created from this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({
    example: "2023-12-31",
    required: false,
    description: "Filter users created until this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}

// Enhanced pagination DTO for assignments with additional filters
export class AssignmentSearchPaginationDto extends BaseSearchPaginationDto {
  @ApiProperty({
    example: "2023-01-01",
    required: false,
    description: "Filter assignments created from this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({
    example: "2023-12-31",
    required: false,
    description: "Filter assignments created until this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}

// Enhanced pagination DTO for assignment sessions with additional filters
export class AssignmentSessionSearchPaginationDto extends BaseSearchPaginationDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    required: false,
    description: "Filter assignment sessions by assignment ID",
  })
  @IsOptional()
  @IsString()
  assignmentId?: string;

  @ApiProperty({
    example: "2023-01-01",
    required: false,
    description:
      "Filter assignment sessions created from this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({
    example: "2023-12-31",
    required: false,
    description:
      "Filter assignment sessions created until this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdTo?: string;

  @ApiProperty({
    example: "2023-09",
    required: false,
    description: "Filter assignment sessions by month (YYYY-MM format)",
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}$/, {
    message: "Month must be in YYYY-MM format",
  })
  month?: string;
}
