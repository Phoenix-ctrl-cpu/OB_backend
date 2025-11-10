import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { StudentsIssues } from "@issueEntities/students-issues.entity";

@Injectable()
export class StudentsIssuesRepository {
  protected readonly logger = CustomLogger.create(
    StudentsIssuesRepository.name,
  );
  constructor(
    @InjectRepository(StudentsIssues)
    private readonly studentsIssuesRepository: Repository<StudentsIssues>,
  ) {}

  async assignIssueToStudent(
    studentId: string,
    issueId: string,
    createdBy?: string,
  ): Promise<StudentsIssues> {
    const assignment = this.studentsIssuesRepository.create({
      studentId,
      issueId,
      createdBy,
    });
    return await this.studentsIssuesRepository.save(assignment);
  }

  async removeIssueFromStudent(
    studentId: string,
    issueId: string,
  ): Promise<void> {
    await this.studentsIssuesRepository.delete({
      studentId,
      issueId,
    });
  }

  async findStudentIssues(studentId: string): Promise<StudentsIssues[]> {
    return await this.studentsIssuesRepository.find({
      where: { studentId },
      relations: ["issue"],
      order: { createdAt: "DESC" },
    });
  }

  async findIssueStudents(issueId: string): Promise<StudentsIssues[]> {
    return await this.studentsIssuesRepository.find({
      where: { issueId },
      relations: ["student"],
      order: { createdAt: "DESC" },
    });
  }

  async findAssignment(
    studentId: string,
    issueId: string,
  ): Promise<StudentsIssues | null> {
    return await this.studentsIssuesRepository.findOne({
      where: { studentId, issueId },
    });
  }

  async checkIfStudentHasIssue(
    studentId: string,
    issueId: string,
  ): Promise<boolean> {
    const assignment = await this.findAssignment(studentId, issueId);
    return assignment !== null;
  }

  async getStudentsByIssue(issueId: string): Promise<StudentsIssues[]> {
    return await this.studentsIssuesRepository
      .createQueryBuilder("studentsIssues")
      .leftJoinAndSelect("studentsIssues.student", "student")
      .where("studentsIssues.issueId = :issueId", { issueId })
      .orderBy("studentsIssues.createdAt", "DESC")
      .getMany();
  }

  async getIssuesByStudent(studentId: string): Promise<StudentsIssues[]> {
    return await this.studentsIssuesRepository
      .createQueryBuilder("studentsIssues")
      .leftJoinAndSelect("studentsIssues.issue", "issue")
      .where("studentsIssues.studentId = :studentId", { studentId })
      .andWhere("issue.isDeleted = :isDeleted", { isDeleted: false })
      .orderBy("studentsIssues.createdAt", "DESC")
      .getMany();
  }

  async deleteAllByStudentId(studentId: string): Promise<void> {
    await this.studentsIssuesRepository.delete({ studentId });
  }
}
