import { ApiProperty } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsUUID,
  IsOptional,
  IsString,
  IsDateString,
  IsArray,
  ArrayMinSize,
} from "class-validator";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";

export class AssignParentToStudentDto {
  @ApiProperty({
    description: "Parent IDs to assign to the student",
    example: [
      "123e4567-e89b-12d3-a456-426614174000",
      "223e4567-e89b-12d3-a456-426614174001",
    ],
    type: [String],
  })
  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1, { message: "At least one parent ID is required" })
  @IsUUID("4", { each: true, message: "Each parent ID must be a valid UUID" })
  parentIds: string[];
}

export class AssignSingleParentToStudentDto {
  @ApiProperty({
    description: "Parent ID to assign to the student",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsNotEmpty()
  @IsUUID("4", { message: "Parent ID must be a valid UUID" })
  parentId: string;
}

export class StudentParentResponseDto {
  @ApiProperty({
    description: "Student-Parent relationship ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Student ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  studentId: string;

  @ApiProperty({
    description: "Parent ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  parentId: string;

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

  @ApiProperty({
    description: "User who created the relationship",
    example: "OPTIONAL",
    required: false,
  })
  createdBy?: string;

  @ApiProperty({
    description: "User who last updated the relationship",
    example: "OPTIONAL",
    required: false,
  })
  updatedBy?: string;

  @ApiProperty({
    description: "Student information",
    required: false,
  })
  student?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };

  @ApiProperty({
    description: "Parent information",
    required: false,
  })
  parent?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export class AssignParentsToStudentResponseDto {
  @ApiProperty({
    description: "List of successfully created student-parent relationships",
    type: [StudentParentResponseDto],
  })
  data: StudentParentResponseDto[];

  @ApiProperty({
    description: "Total number of relationships created",
    example: 2,
  })
  created: number;

  @ApiProperty({
    description: "List of parent IDs that were skipped (already associated)",
    type: [String],
    example: [],
  })
  skipped: string[];

  @ApiProperty({
    description: "Success message",
    example: "Successfully assigned 2 parent(s) to student",
  })
  message: string;
}

export class StudentParentListResponseDto {
  @ApiProperty({
    description: "List of student-parent relationships",
    type: [StudentParentResponseDto],
  })
  data: StudentParentResponseDto[];

  @ApiProperty({
    description: "Total number of relationships",
    example: 10,
  })
  total: number;
}

export class ParentListResponseDto {
  @ApiProperty({
    description: "List of parents",
    type: [Object],
  })
  data: Array<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    mobilePhone?: string;
    homePhone?: string;
    workPhone?: string;
  }>;

  @ApiProperty({
    description: "Total number of parents",
    example: 5,
  })
  total: number;
}

// Query DTOs for pagination, searching, and sorting
export class StudentParentQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Filter relationships created from this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Filter relationships created until this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdTo?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Search by student name or email",
  })
  @IsOptional()
  @IsString()
  studentSearch?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Search by parent name or email",
  })
  @IsOptional()
  @IsString()
  parentSearch?: string;
}

export class ParentsByStudentQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Filter parents created from this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Filter parents created until this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}

export class StudentsByParentQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Filter students created from this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Filter students created until this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}

export class StudentsWithParentsQueryDto extends BaseSearchPaginationDto {
  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Filter students created from this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdFrom?: string;

  @ApiProperty({
    example: "OPTIONAL",
    required: false,
    description: "Filter students created until this date (YYYY-MM-DD)",
  })
  @IsOptional()
  @IsDateString()
  createdTo?: string;
}

export class StudentWithParentsDto {
  @ApiProperty({
    description: "Student ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  id: string;

  @ApiProperty({
    description: "Student email",
    example: "john.doe@example.com",
  })
  email: string;

  @ApiProperty({
    description: "Student first name",
    example: "John",
  })
  firstName: string;

  @ApiProperty({
    description: "Student last name",
    example: "Doe",
  })
  lastName: string;

  @ApiProperty({
    description: "Student street address",
    example: "OPTIONAL",
    required: false,
  })
  street?: string;

  @ApiProperty({
    description: "Student city",
    example: "OPTIONAL",
    required: false,
  })
  city?: string;

  @ApiProperty({
    description: "Student state",
    example: "OPTIONAL",
    required: false,
  })
  state?: string;

  @ApiProperty({
    description: "Student zip code",
    example: "OPTIONAL",
    required: false,
  })
  zip?: string;

  @ApiProperty({
    description: "Student school",
    example: "OPTIONAL",
    required: false,
  })
  school?: string;

  @ApiProperty({
    description: "Student grade",
    example: "10",
    required: false,
  })
  grade?: string;

  @ApiProperty({
    description: "Student gender",
    example: "OPTIONAL",
    required: false,
  })
  gender?: string;

  @ApiProperty({
    description: "Student notes",
    example: "OPTIONAL",
    required: false,
  })
  notes?: string;

  @ApiProperty({
    description: "Student mobile phone",
    example: "OPTIONAL",
    required: false,
  })
  mobilePhone?: string;

  @ApiProperty({
    description: "Student home phone",
    example: "OPTIONAL",
    required: false,
  })
  homePhone?: string;

  @ApiProperty({
    description: "Student graduation year",
    example: 2025,
    required: false,
  })
  graduationYear?: number;

  @ApiProperty({
    description: "Student status",
    example: "active",
  })
  status: string;

  @ApiProperty({
    description: "Student creation timestamp",
    example: "2023-01-01T00:00:00.000Z",
  })
  createdAt: Date;

  @ApiProperty({
    description: "Student last update timestamp",
    example: "2023-01-01T00:00:00.000Z",
  })
  updatedAt: Date;

  @ApiProperty({
    description: "List of associated parents",
    type: [Object],
  })
  parents: Array<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    mobilePhone?: string;
    homePhone?: string;
    workPhone?: string;
  }>;
}

export class StudentsWithParentsListResponseDto {
  @ApiProperty({
    description: "List of students with their parents",
    type: [StudentWithParentsDto],
  })
  data: StudentWithParentsDto[];

  @ApiProperty({
    description: "Total number of students",
    example: 25,
  })
  total: number;
}
