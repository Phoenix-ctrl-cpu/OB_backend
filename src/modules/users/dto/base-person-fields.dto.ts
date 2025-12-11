import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  Matches,
} from "class-validator";
import { Transform } from "class-transformer";
import { IsPersonName } from "@common/decorators/person-name.decorator";

/**
 * Base class with common name fields (firstName, lastName)
 * Shared across User, Student, Parent, and other person-related DTOs
 */
export class BaseNameFieldsDto {
  @ApiProperty({ example: "John" })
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

  @ApiProperty({ example: "Doe" })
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
}

/**
 * Base class with common person fields shared between Student and Parent DTOs
 * Extend this class to avoid duplication of common fields
 */
export class BasePersonFieldsDto extends BaseNameFieldsDto {
  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Street must be a string" })
  @MinLength(1, {
    message: "Street must be at least 1 character when provided",
  })
  @MaxLength(100, { message: "Street must not exceed 100 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  street?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "City must be a string" })
  @MinLength(1, { message: "City must be at least 1 character when provided" })
  @MaxLength(50, { message: "City must not exceed 50 characters" })
  @Matches(/^[a-zA-Z][a-zA-Z .'-]*$/, {
    message:
      "City must start with a letter and can only contain letters, spaces, hyphens, periods, and apostrophes",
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
  @IsString({ message: "Mobile phone must be a string" })
  @Matches(/^\+?\d{10,15}$/, {
    message:
      "Mobile phone must be 10-15 digits with optional + sign at the start",
  })
  @Transform(({ value }) => (value as string)?.trim())
  mobilePhone?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Home phone must be a string" })
  @Matches(/^\+?\d{10,15}$/, {
    message:
      "Home phone must be 10-15 digits with optional + sign at the start",
  })
  @Transform(({ value }) => (value as string)?.trim())
  homePhone?: string;
}
