import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsOptional,
  IsEnum,
  IsEmail,
  IsDateString,
} from "class-validator";
import { Gender } from "@common/enums/user.enums";
import { StudentStatus } from "@common/enums/student.enum";
import { Parent } from "@userEntities/parent.entity";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";

export class CreateStudentDto {
  @ApiProperty({ example: "john.doe@example.com" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "John" })
  @IsString()
  firstName: string;

  @ApiProperty({ example: "Doe" })
  @IsString()
  lastName: string;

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
  school?: string;

  @ApiProperty({ example: "10th Grade", required: false })
  @IsOptional()
  @IsString()
  grade?: string;

  @ApiProperty({ example: "male", enum: Gender, required: false })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({ example: "Student notes", required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  @IsOptional()
  @IsString()
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  @IsOptional()
  @IsString()
  homePhone?: string;

  @ApiProperty({ example: "2000-01-01", required: false })
  @IsOptional()
  dateOfBirth?: Date;
}

export class UpdateStudentDto {
  @ApiProperty({ example: "John", required: false })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ example: "Doe", required: false })
  @IsOptional()
  @IsString()
  lastName?: string;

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
  school?: string;

  @ApiProperty({ example: "10th Grade", required: false })
  @IsOptional()
  @IsString()
  grade?: string;

  @ApiProperty({ example: "male", enum: Gender, required: false })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({ example: "Student notes", required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  @IsOptional()
  @IsString()
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  @IsOptional()
  @IsString()
  homePhone?: string;

  @ApiProperty({ example: "2000-01-01", required: false })
  @IsOptional()
  dateOfBirth?: Date;

  @ApiProperty({ example: "active", enum: StudentStatus, required: false })
  @IsOptional()
  @IsEnum(StudentStatus)
  status?: StudentStatus;
}

export class StudentResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "john.doe@example.com" })
  email: string;

  @ApiProperty({ example: "John" })
  firstName: string;

  @ApiProperty({ example: "Doe" })
  lastName: string;

  @ApiProperty({ example: "123 Main St", required: false })
  street?: string;

  @ApiProperty({ example: "New York", required: false })
  city?: string;

  @ApiProperty({ example: "NY", required: false })
  state?: string;

  @ApiProperty({ example: "10001", required: false })
  zip?: string;

  @ApiProperty({ example: "Lincoln High School", required: false })
  school?: string;

  @ApiProperty({ example: "10th Grade", required: false })
  grade?: string;

  @ApiProperty({ example: "male", enum: Gender, required: false })
  gender?: Gender;

  @ApiProperty({ example: "Student notes", required: false })
  notes?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  homePhone?: string;

  @ApiProperty({ example: "2000-01-01", required: false })
  dateOfBirth?: Date;

  @ApiProperty({ example: "active", enum: StudentStatus })
  status: StudentStatus;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  updatedAt: Date;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440002",
    required: false,
  })
  createdBy?: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440003",
    required: false,
  })
  updatedBy?: string;

  @ApiProperty({ type: [Parent], required: false })
  parents?: Parent[];
}

export class StudentWithParentsResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "john.doe@example.com" })
  email: string;

  @ApiProperty({ example: "John" })
  firstName: string;

  @ApiProperty({ example: "Doe" })
  lastName: string;

  @ApiProperty({ example: "123 Main St", required: false })
  street?: string;

  @ApiProperty({ example: "New York", required: false })
  city?: string;

  @ApiProperty({ example: "NY", required: false })
  state?: string;

  @ApiProperty({ example: "10001", required: false })
  zip?: string;

  @ApiProperty({ example: "Lincoln High School", required: false })
  school?: string;

  @ApiProperty({ example: "10th Grade", required: false })
  grade?: string;

  @ApiProperty({ example: "male", enum: Gender, required: false })
  gender?: Gender;

  @ApiProperty({ example: "Student notes", required: false })
  notes?: string;

  @ApiProperty({ example: "+1234567890", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  homePhone?: string;

  @ApiProperty({ example: "2000-01-01", required: false })
  dateOfBirth?: Date;

  @ApiProperty({ example: "active", enum: StudentStatus })
  status: StudentStatus;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  updatedAt: Date;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440002",
    required: false,
  })
  createdBy?: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440003",
    required: false,
  })
  updatedBy?: string;

  @ApiProperty({ type: [Parent] })
  parents: Parent[];
}

export class StudentQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({ example: "active", enum: StudentStatus, required: false })
  @IsOptional()
  @IsEnum(StudentStatus)
  status?: StudentStatus;

  @ApiProperty({ example: "2025-01-01", required: false })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({ example: "2025-12-31", required: false })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}
