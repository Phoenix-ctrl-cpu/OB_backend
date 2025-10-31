import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsOptional, IsEmail, IsDateString } from "class-validator";
import { Student } from "@userEntities/student.entity";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";

export class CreateParentDto {
  @ApiProperty({ example: "jane.doe@example.com" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "Jane" })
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

  @ApiProperty({ example: "+1234567890", required: false })
  @IsOptional()
  @IsString()
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  @IsOptional()
  @IsString()
  homePhone?: string;

  @ApiProperty({ example: "+1234567892", required: false })
  @IsOptional()
  @IsString()
  workPhone?: string;
}

export class UpdateParentDto {
  @ApiProperty({ example: "Jane", required: false })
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

  @ApiProperty({ example: "+1234567890", required: false })
  @IsOptional()
  @IsString()
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  @IsOptional()
  @IsString()
  homePhone?: string;

  @ApiProperty({ example: "+1234567892", required: false })
  @IsOptional()
  @IsString()
  workPhone?: string;
}

export class ParentResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "jane.doe@example.com" })
  email: string;

  @ApiProperty({ example: "Jane" })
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

  @ApiProperty({ example: "+1234567890", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  homePhone?: string;

  @ApiProperty({ example: "+1234567892", required: false })
  workPhone?: string;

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

  @ApiProperty({ type: [Student], required: false })
  students?: Student[];
}

export class ParentWithStudentsResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "jane.doe@example.com" })
  email: string;

  @ApiProperty({ example: "Jane" })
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

  @ApiProperty({ example: "+1234567890", required: false })
  mobilePhone?: string;

  @ApiProperty({ example: "+1234567891", required: false })
  homePhone?: string;

  @ApiProperty({ example: "+1234567892", required: false })
  workPhone?: string;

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

  @ApiProperty({ type: [Student] })
  students: Student[];
}

export class ParentQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({ example: "2025-01-01", required: false })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({ example: "2025-12-31", required: false })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}
