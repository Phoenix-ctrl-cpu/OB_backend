import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { AssignmentSubject } from "@assignmentEntities/assignment-subject.entity";

@Injectable()
export class AssignmentSubjectRepository {
  protected readonly logger = CustomLogger.create(
    AssignmentSubjectRepository.name,
  );

  constructor(
    @InjectRepository(AssignmentSubject)
    private readonly assignmentSubjectRepository: Repository<AssignmentSubject>,
  ) {}

  async createAssignmentSubject(
    createData: Partial<AssignmentSubject>,
  ): Promise<AssignmentSubject> {
    const newAssignmentSubject =
      this.assignmentSubjectRepository.create(createData);
    return await this.assignmentSubjectRepository.save(newAssignmentSubject);
  }

  async findAll(): Promise<AssignmentSubject[]> {
    return await this.assignmentSubjectRepository.find({
      relations: ["assignment", "subject", "createdByUser", "updatedByUser"],
    });
  }

  async findById(id: string): Promise<AssignmentSubject | null> {
    return await this.assignmentSubjectRepository.findOne({
      where: { id },
      relations: ["assignment", "subject", "createdByUser", "updatedByUser"],
    });
  }

  async updateAssignmentSubject(
    id: string,
    updateData: Partial<AssignmentSubject>,
  ): Promise<AssignmentSubject | null> {
    await this.assignmentSubjectRepository.update(id, updateData);
    return this.findById(id);
  }

  async deleteAssignmentSubject(id: string): Promise<void> {
    await this.assignmentSubjectRepository.delete(id);
  }

  async findByAssignmentId(assignmentId: string): Promise<AssignmentSubject[]> {
    return await this.assignmentSubjectRepository.find({
      where: { assignmentId },
      relations: ["assignment", "subject", "createdByUser", "updatedByUser"],
    });
  }

  async findBySubjectId(subjectId: string): Promise<AssignmentSubject[]> {
    return await this.assignmentSubjectRepository.find({
      where: { subjectId },
      relations: ["assignment", "subject", "createdByUser", "updatedByUser"],
    });
  }

  async findByAssignmentAndSubject(
    assignmentId: string,
    subjectId: string,
  ): Promise<AssignmentSubject | null> {
    return await this.assignmentSubjectRepository.findOne({
      where: { assignmentId, subjectId },
      relations: ["assignment", "subject", "createdByUser", "updatedByUser"],
    });
  }
}
