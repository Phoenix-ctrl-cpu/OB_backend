import { IsOptional, IsString, Matches } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class ExportSessionsDto {
  @ApiPropertyOptional({
    description: "Filter by parent ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiPropertyOptional({
    description: "Filter by student ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsOptional()
  @IsString()
  studentId?: string;

  @ApiPropertyOptional({
    description: "Filter by tutor ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsOptional()
  @IsString()
  tutorId?: string;

  @ApiPropertyOptional({
    description: "Filter by subject ID",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsOptional()
  @IsString()
  subjectId?: string;

  @ApiPropertyOptional({
    description: "Filter by month (MM-YYYY format)",
    example: "12-2024",
  })
  @IsOptional()
  @IsString()
  @Matches(/^(0[1-9]|1[0-2])-\d{4}$/, {
    message: "Month must be in MM-YYYY format",
  })
  month?: string;
}

export class ExportStudentsDto {
  @ApiPropertyOptional({
    description: "Filter by student status",
    example: "active",
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    description: "Filter by grade",
    example: "10",
  })
  @IsOptional()
  @IsString()
  grade?: string;

  @ApiPropertyOptional({
    description: "Filter by school",
    example: "ABC High School",
  })
  @IsOptional()
  @IsString()
  school?: string;
}
