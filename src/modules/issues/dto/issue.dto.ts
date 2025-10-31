import { IsString, IsOptional, MaxLength, IsUUID } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Issue } from "@issueEntities/issue.entity";

export class CreateIssueDto {
  @ApiProperty({ example: "Login Issues" })
  @IsString()
  @MaxLength(100)
  title: string;

  @ApiProperty({
    example: "uuid-of-category",
    description: "Category ID from the categories table",
  })
  @IsUUID()
  categoryId: string;

  @ApiProperty({ example: "User cannot login to the system", required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateIssueDto {
  @ApiProperty({ example: "Login Issues", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  title?: string;

  @ApiProperty({
    example: "uuid-of-category",
    description: "Category ID from the categories table",
    required: false,
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiProperty({ example: "User cannot login to the system", required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class AssignIssueToStudentDto {
  @ApiProperty({ example: "student-uuid-here" })
  @IsUUID()
  studentId: string;
}

export class RemoveIssueFromStudentDto {
  @ApiProperty({ example: "student-uuid-here" })
  @IsUUID()
  studentId: string;
}

export class CategoryDto {
  @ApiProperty({ example: "uuid-here" })
  id: string;

  @ApiProperty({ example: "Technical" })
  name: string;

  @ApiProperty({ example: "Technical issues related to system functionality" })
  description?: string;
}

export class IssueResponseDto {
  @ApiProperty({ example: "uuid-here" })
  id: string;

  @ApiProperty({ example: "Login Issues" })
  title: string;

  @ApiProperty({ type: CategoryDto })
  category: CategoryDto;

  @ApiProperty({ example: "User cannot login to the system", required: false })
  description?: string;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  createdAt: Date;

  @ApiProperty({ example: "2023-01-01T00:00:00.000Z" })
  updatedAt: Date;

  @ApiProperty({ example: "creator-uuid-here" })
  createdBy: string;

  @ApiProperty({ example: "updater-uuid-here", required: false })
  updatedBy?: string;
}

// Helper function to map Issue entity to IssueResponseDto
export function mapIssueToResponseDto(issue: Issue): IssueResponseDto {
  return {
    id: issue.id,
    title: issue.title,
    category: {
      id: issue.category.id,
      name: issue.category.name,
      description: issue.category.description,
    },
    description: issue.description,
    createdAt: issue.createdAt,
    updatedAt: issue.updatedAt,
    createdBy: issue.createdBy,
    updatedBy: issue.updatedBy,
  };
}
