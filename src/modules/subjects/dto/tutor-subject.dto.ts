import { IsUUID, IsDate, IsOptional, IsNotEmpty } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { TutorSubject } from "@subjectEntities/tutor-subject.entity";
import { User } from "@userEntities/user.entity";
import { Subject } from "@subjectEntities/subject.entity";

export class AssignSubjectToTutorDto {
  @ApiProperty({
    example: "123-455-755-443",
    description: "UUID of the tutor user",
  })
  @IsNotEmpty({ message: "Tutor ID is required" })
  @IsUUID("4", { message: "Tutor ID must be a valid UUID" })
  tutorId: string;

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440001",
    description: "UUID of the subject to assign",
  })
  @IsNotEmpty({ message: "Subject ID is required" })
  @IsUUID("4", { message: "Subject ID must be a valid UUID" })
  subjectId: string;
}

export class TutorSubjectResponseDto {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  id: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  tutorId: string;

  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440001" })
  @IsUUID()
  subjectId: string;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  createdAt: Date;

  @ApiProperty({ example: "2025-01-15T10:00:00.000Z" })
  @IsDate()
  updatedAt: Date;

  @ApiProperty({ required: false, example: "OPTIONAL" })
  @IsOptional()
  @IsUUID()
  createdBy?: string;

  @ApiProperty({ required: false, example: "OPTIONAL" })
  @IsOptional()
  @IsUUID()
  updatedBy?: string;

  @ApiProperty({ type: () => User })
  tutor: User;

  @ApiProperty({ type: () => Subject })
  subject: Subject;
}

export class TutorSubjectListResponseDto {
  @ApiProperty({ type: [TutorSubjectResponseDto] })
  data: TutorSubjectResponseDto[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 25 })
  total: number;

  @ApiProperty({ example: 3 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNext: boolean;

  @ApiProperty({ example: false })
  hasPrev: boolean;
}

// Helper function to map TutorSubject entity to TutorSubjectResponseDto
export const mapTutorSubjectToResponseDto = (
  tutorSubject: TutorSubject,
): TutorSubjectResponseDto => {
  return {
    id: tutorSubject.id,
    tutorId: tutorSubject.tutorId,
    subjectId: tutorSubject.subjectId,
    createdAt: tutorSubject.createdAt,
    updatedAt: tutorSubject.updatedAt,
    createdBy: tutorSubject.createdBy,
    updatedBy: tutorSubject.updatedBy,
    tutor: tutorSubject.tutor,
    subject: tutorSubject.subject,
  };
};
