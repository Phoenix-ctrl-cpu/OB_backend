import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsOptional,
  IsEnum,
  IsEmail,
  IsDateString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Matches,
  IsNumber,
} from "class-validator";
import { Transform, Type } from "class-transformer";
import { Gender } from "@common/enums/user.enums";
import { StudentStatus } from "@common/enums/student.enum";
import { Parent } from "@userEntities/parent.entity";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";
import { IsGraduationYear } from "@common/decorators/graduation-year.decorator";
import { IsPersonName } from "@common/decorators/person-name.decorator";
import { Subject } from "@subjectEntities/subject.entity";
import { Issue } from "@issueEntities/issue.entity";
import { BasePersonFieldsDto } from "./base-person-fields.dto";
import { BasePersonResponseDto } from "./base-person-response.dto";
import { Assignment } from "@assignmentEntities/assignment.entity";

// Base class with common student fields to avoid duplication
export class BaseStudentFieldsDto extends BasePersonFieldsDto {
  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "School must be a string" })
  @MinLength(1, {
    message: "School must be at least 1 character when provided",
  })
  @MaxLength(255, { message: "School must not exceed 255 characters" })
  @Matches(/^[a-z][a-z0-9 .,'&-]*$/i, {
    message:
      "School must start with a letter and can only contain letters, numbers, spaces, and common punctuation (.,'-&)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  school?: string;

  @ApiProperty({ example: "10", required: false })
  @IsOptional()
  @IsString({ message: "Grade must be a string" })
  @Type(() => String)
  grade?: string;

  @ApiProperty({ example: "OPTIONAL", enum: Gender, required: false })
  @IsOptional()
  @IsEnum(Gender, {
    message:
      "Gender must be one of the following values: male, female, other, prefer_not_to_say",
  })
  gender?: Gender;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsString({ message: "Notes must be a string" })
  @MaxLength(100000, { message: "Notes must not exceed 100,000 characters" })
  @Transform(({ value }) => (value as string)?.trim())
  notes?: string;

  @ApiProperty({ example: 2025, required: false })
  @IsOptional()
  @IsNumber({}, { message: "Graduation year must be a number" })
  @IsGraduationYear()
  @Type(() => Number)
  graduationYear?: number;
}

export class CreateStudentDto extends BaseStudentFieldsDto {
  @ApiProperty({ example: "john.doe@example.com" })
  @IsNotEmpty({ message: "Email is required" })
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Invalid email format" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email: string;

  @IsNotEmpty({ message: "First name is required" })
  @ApiProperty({ example: "John" })
  @IsString({ message: "First name must be a string" })
  @MinLength(2, { message: "First name must be at least 2 characters" })
  @MaxLength(50, { message: "First name must not exceed 50 characters" })
  @IsPersonName({
    message:
      "First name must start with a letter and can only contain letters, spaces, backticks, and apostrophes (2-50 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  firstName: string;

  @IsNotEmpty({ message: "Last name is required" })
  @ApiProperty({ example: "Doe" })
  @IsString({ message: "Last name must be a string" })
  @MinLength(2, { message: "Last name must be at least 2 characters" })
  @MaxLength(50, { message: "Last name must not exceed 50 characters" })
  @IsPersonName({
    message:
      "Last name must start with a letter and can only contain letters, spaces, backticks, and apostrophes (2-50 characters)",
  })
  @Transform(({ value }) => (value as string)?.trim())
  lastName: string;
}

export class UpdateStudentDto extends BaseStudentFieldsDto {
  @ApiProperty({
    example: "test@gmail.com",
    description: "Student's email address",
    required: false,
  })
  @IsOptional()
  @MaxLength(255, { message: "Email must not exceed 255 characters" })
  @IsEmail({}, { message: "Invalid email format" })
  @Matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Email must be in a valid format",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  email?: string;

  @ApiProperty({ example: "OPTIONAL", enum: StudentStatus, required: false })
  @IsOptional()
  @IsEnum(StudentStatus, {
    message:
      "Status must be one of the following values: active, inactive, prospective",
  })
  status?: StudentStatus;
}

// Base class with common student response fields to avoid duplication
export class BaseStudentResponseDto extends BasePersonResponseDto {
  @ApiProperty({ example: "OPTIONAL", required: false })
  school?: string;

  @ApiProperty({ example: "10", required: false })
  grade?: string;

  @ApiProperty({ example: "OPTIONAL", enum: Gender, required: false })
  gender?: Gender;

  @ApiProperty({ example: "OPTIONAL", required: false })
  notes?: string;

  @ApiProperty({ example: 2025, required: false })
  graduationYear?: number;

  @ApiProperty({ example: "OPTIONAL", enum: StudentStatus })
  status: StudentStatus;
}

export class StudentResponseDto extends BaseStudentResponseDto {
  @ApiProperty({
    type: [Parent],
    example: "OPTIONAL",
    required: false,
  })
  parents?: Parent[];

  @ApiProperty({
    type: [Subject],
    example: "OPTIONAL",
    required: false,
  })
  subjects?: Subject[];

  @ApiProperty({
    type: [Issue],
    example: "OPTIONAL",
    required: false,
  })
  issues?: Issue[];

  @ApiProperty({
    type: [Assignment],
    example: "OPTIONAL",
    required: false,
  })
  assignments?: Assignment[];
}

export class StudentWithParentsResponseDto extends BaseStudentResponseDto {
  @ApiProperty({ type: [Parent] })
  parents: Parent[];
}

export class StudentQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({ example: "OPTIONAL", enum: StudentStatus, required: false })
  @IsOptional()
  @IsEnum(StudentStatus, {
    message:
      "Status must be one of the following values: active, inactive, prospective",
  })
  status?: StudentStatus;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({ example: "OPTIONAL", required: false })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}
