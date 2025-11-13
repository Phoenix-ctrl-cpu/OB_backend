import {
  IsString,
  IsUUID,
  IsDate,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Matches,
} from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { Subject } from "@subjectEntities/subject.entity";

export class CreateSubjectDto {
  @ApiProperty({ example: "Mathematics" })
  @IsNotEmpty({ message: "Subject name is required" })
  @IsString({ message: "Subject name must be a string" })
  @MinLength(2, { message: "Subject name must be at least 2 characters" })
  @MaxLength(100, { message: "Subject name must not exceed 100 characters" })
  @Matches(/^[a-zA-Z0-9\s\-&',().]+$/, {
    message:
      "Subject name can only contain letters, numbers, spaces, and common punctuation (&, ', -, comma, period, parentheses)",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  name: string;
}

export class UpdateSubjectDto {
  @ApiProperty({ example: "Mathematics" })
  @IsString({ message: "Subject name must be a string" })
  @MinLength(2, { message: "Subject name must be at least 2 characters" })
  @MaxLength(100, { message: "Subject name must not exceed 100 characters" })
  @Matches(/^[a-zA-Z0-9\s\-&',().]+$/, {
    message:
      "Subject name can only contain letters, numbers, spaces, and common punctuation (&, ', -, comma, period, parentheses)",
  })
  @Transform(({ value }) => (value as string)?.trim().toLowerCase())
  name: string;
}

export class SubjectResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  id: string;

  @ApiProperty({ example: "Mathematics" })
  @IsString()
  name: string;

  @ApiProperty({ example: "2025-09-05T10:00:00.000Z" })
  @IsDate()
  createdAt: Date;
}

// Helper function to map Subject entity to SubjectResponseDto
export const mapSubjectToResponseDto = (
  subject: Subject,
): SubjectResponseDto => {
  return {
    id: subject.id,
    name: subject.name,
    createdAt: subject.createdAt,
  };
};

export class SubjectListResponseDto {
  data: SubjectResponseDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
