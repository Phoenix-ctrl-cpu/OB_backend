import {
  IsString,
  IsEmail,
  IsOptional,
  IsUUID,
  IsDateString,
  IsNumber,
  IsEnum,
  Min,
  Max,
  IsNotEmpty,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { Gender } from "@common/enums/user.enums";

export class CreateUserDetailsDto {
  @ApiProperty({ example: "user-uuid-here" })
  @IsUUID()
  userId: string;

  @ApiProperty({
    example: Gender.MALE,
    enum: Gender,
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({ example: "1990-01-15", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({ example: "secondary@example.com", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsEmail({}, { message: "Email must be a valid email address" })
  secondaryEmail?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  homePhone?: string;

  @ApiProperty({ example: "+1234567892", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  workPhone?: string;

  @ApiProperty({ example: "123 Main St", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  street?: string;

  @ApiProperty({ example: "New York", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  city?: string;

  @ApiProperty({ example: "NY", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  state?: string;

  @ApiProperty({ example: "10001", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  zip?: string;

  @ApiProperty({ example: "Lincoln High School", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  highSchool?: string;

  @ApiProperty({ example: "Harvard University", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  undergradUniversity?: string;

  @ApiProperty({ example: "Computer Science", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  major?: string;

  @ApiProperty({ example: "Mathematics", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  minor?: string;

  @ApiProperty({ example: "MIT", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  school?: string;

  @ApiProperty({ example: "12th Grade", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  grade?: string;

  @ApiProperty({ example: 50.0, required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(999999.99)
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "Student notes here", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  notes?: string;

  @ApiProperty({ example: "creator-uuid-here", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsUUID()
  createdBy?: string;
}

export class UpdateUserDetailsDto {
  @ApiProperty({
    example: Gender.FEMALE,
    enum: Gender,
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({ example: "1990-01-15", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({ example: "secondary@example.com", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsEmail({}, { message: "Email must be a valid email address" })
  secondaryEmail?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  homePhone?: string;

  @ApiProperty({ example: "+1234567892", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  workPhone?: string;

  @ApiProperty({ example: "123 Main St", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  street?: string;

  @ApiProperty({ example: "New York", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  city?: string;

  @ApiProperty({ example: "NY", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  state?: string;

  @ApiProperty({ example: "10001", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  zip?: string;

  @ApiProperty({ example: "Lincoln High School", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  highSchool?: string;

  @ApiProperty({ example: "Harvard University", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  undergradUniversity?: string;

  @ApiProperty({ example: "Computer Science", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  major?: string;

  @ApiProperty({ example: "Mathematics", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  minor?: string;

  @ApiProperty({ example: "MIT", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  school?: string;

  @ApiProperty({ example: "12th Grade", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  grade?: string;

  @ApiProperty({ example: 75.0, required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(999999.99)
  @Type(() => Number)
  hourlyRate?: number;

  @ApiProperty({ example: "Updated student notes", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  notes?: string;

  @ApiProperty({ example: "updater-uuid-here", required: false })
  @IsOptional()
  @IsNotEmpty()
  @IsUUID()
  updatedBy?: string;
}

export class UserDetailsResponseDto {
  @ApiProperty({ example: "uuid-here" })
  id: string;

  @ApiProperty({ example: "user-uuid-here" })
  userId: string;

  @ApiProperty({
    example: Gender.MALE,
    enum: Gender,
    required: false,
  })
  gender?: Gender;

  @ApiProperty({ example: "1990-01-15", required: false })
  dateOfBirth?: string;

  @ApiProperty({ example: "secondary@example.com", required: false })
  secondaryEmail?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  homePhone?: string;

  @ApiProperty({ example: "+1234567892", required: false })
  workPhone?: string;

  @ApiProperty({ example: "123 Main St", required: false })
  street?: string;

  @ApiProperty({ example: "New York", required: false })
  city?: string;

  @ApiProperty({ example: "NY", required: false })
  state?: string;

  @ApiProperty({ example: "10001", required: false })
  zip?: string;

  @ApiProperty({ example: "Lincoln High School", required: false })
  highSchool?: string;

  @ApiProperty({ example: "Harvard University", required: false })
  undergradUniversity?: string;

  @ApiProperty({ example: "Computer Science", required: false })
  major?: string;

  @ApiProperty({ example: "Mathematics", required: false })
  minor?: string;

  @ApiProperty({ example: "MIT", required: false })
  school?: string;

  @ApiProperty({ example: "12th Grade", required: false })
  grade?: string;

  @ApiProperty({ example: 50.0, required: false })
  hourlyRate?: number;

  @ApiProperty({ example: "Student notes here", required: false })
  notes?: string;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  createdAt: string;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  updatedAt: string;

  @ApiProperty({ example: "creator-uuid-here", required: false })
  createdBy?: string;

  @ApiProperty({ example: "updater-uuid-here", required: false })
  updatedBy?: string;
}

export class GetUserDetailsByUserIdDto {
  @ApiProperty({ example: "user-uuid-here" })
  @IsUUID()
  userId: string;
}
