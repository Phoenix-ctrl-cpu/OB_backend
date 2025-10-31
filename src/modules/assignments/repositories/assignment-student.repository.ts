import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { AssignmentStudent } from "@assignmentEntities/assignment-student.entity";

@Injectable()
export class AssignmentStudentRepository {
  protected readonly logger = CustomLogger.create(
    AssignmentStudentRepository.name,
  );

  constructor(
    @InjectRepository(AssignmentStudent)
    private readonly assignmentStudentRepository: Repository<AssignmentStudent>,
  ) {}

  async createAssignmentStudent(
    createData: Partial<AssignmentStudent>,
  ): Promise<AssignmentStudent> {
    const newAssignmentStudent =
      this.assignmentStudentRepository.create(createData);
    return await this.assignmentStudentRepository.save(newAssignmentStudent);
  }

  async findAll(): Promise<AssignmentStudent[]> {
    return await this.assignmentStudentRepository.find({
      relations: ["assignment", "student", "createdByUser", "updatedByUser"],
    });
  }

  async findById(id: string): Promise<AssignmentStudent | null> {
    return await this.assignmentStudentRepository.findOne({
      where: { id },
      relations: ["assignment", "student", "createdByUser", "updatedByUser"],
    });
  }

  async updateAssignmentStudent(
    id: string,
    updateData: Partial<AssignmentStudent>,
  ): Promise<AssignmentStudent | null> {
    await this.assignmentStudentRepository.update(id, updateData);
    return this.findById(id);
  }

  async deleteAssignmentStudent(id: string): Promise<void> {
    await this.assignmentStudentRepository.delete(id);
  }

  async findByAssignmentId(assignmentId: string): Promise<AssignmentStudent[]> {
    return await this.assignmentStudentRepository.find({
      where: { assignmentId },
      relations: ["assignment", "student", "createdByUser", "updatedByUser"],
    });
  }

  async findByStudentId(studentId: string): Promise<AssignmentStudent[]> {
    return await this.assignmentStudentRepository.find({
      where: { studentId },
      relations: ["assignment", "student", "createdByUser", "updatedByUser"],
    });
  }

  async findByAssignmentAndStudent(
    assignmentId: string,
    studentId: string,
  ): Promise<AssignmentStudent | null> {
    return await this.assignmentStudentRepository.findOne({
      where: { assignmentId, studentId },
      relations: ["assignment", "student", "createdByUser", "updatedByUser"],
    });
  }
}
