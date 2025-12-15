import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TutorSubject } from "@subjectEntities/tutor-subject.entity";

@Injectable()
export class TutorSubjectRepository {
  constructor(
    @InjectRepository(TutorSubject)
    private readonly tutorSubjectRepository: Repository<TutorSubject>,
  ) {}

  async createTutorSubject(data: Partial<TutorSubject>): Promise<TutorSubject> {
    const tutorSubject = this.tutorSubjectRepository.create(data);
    return await this.tutorSubjectRepository.save(tutorSubject);
  }

  async findAll(): Promise<TutorSubject[]> {
    return await this.tutorSubjectRepository.find({
      order: { createdAt: "DESC" },
    });
  }

  async findById(id: string): Promise<TutorSubject | null> {
    return await this.tutorSubjectRepository.findOne({
      where: { id },
    });
  }

  async findByTutorId(tutorId: string): Promise<TutorSubject[]> {
    return await this.tutorSubjectRepository.find({
      where: { tutorId },
      order: { createdAt: "DESC" },
      relations: ["subject"],
    });
  }

  async findBySubjectId(subjectId: string): Promise<TutorSubject[]> {
    return await this.tutorSubjectRepository.find({
      where: { subjectId },
      order: { createdAt: "DESC" },
    });
  }

  async findByTutorAndSubject(
    tutorId: string,
    subjectId: string,
  ): Promise<TutorSubject | null> {
    return await this.tutorSubjectRepository.findOne({
      where: { tutorId, subjectId },
    });
  }

  async updateTutorSubject(
    id: string,
    data: Partial<TutorSubject>,
  ): Promise<TutorSubject | null> {
    await this.tutorSubjectRepository.update(id, data);
    return await this.findById(id);
  }

  async deleteTutorSubject(id: string): Promise<void> {
    await this.tutorSubjectRepository.delete(id);
  }

  async deleteByTutorAndSubject(
    tutorId: string,
    subjectId: string,
  ): Promise<void> {
    await this.tutorSubjectRepository.delete({ tutorId, subjectId });
  }

  async getTutorsBySubject(subjectId: string): Promise<TutorSubject[]> {
    return await this.tutorSubjectRepository
      .createQueryBuilder("ts")
      .leftJoinAndSelect("ts.tutor", "tutor")
      .leftJoinAndSelect("ts.subject", "subject")
      .where("ts.subjectId = :subjectId", { subjectId })
      .orderBy("ts.createdAt", "DESC")
      .getMany();
  }

  async getSubjectsByTutor(tutorId: string): Promise<TutorSubject[]> {
    return await this.tutorSubjectRepository
      .createQueryBuilder("ts")
      .leftJoinAndSelect("ts.tutor", "tutor")
      .leftJoinAndSelect("ts.subject", "subject")
      .where("ts.tutorId = :tutorId", { tutorId })
      .orderBy("ts.createdAt", "DESC")
      .getMany();
  }

  /**
   * Get tutors by subject with pagination
   */
  async getTutorsBySubjectPaginated(
    subjectId: string,
    page: number,
    limit: number,
  ): Promise<[TutorSubject[], number]> {
    return await this.tutorSubjectRepository
      .createQueryBuilder("ts")
      .leftJoinAndSelect("ts.tutor", "tutor")
      .leftJoinAndSelect("ts.subject", "subject")
      .where("ts.subjectId = :subjectId", { subjectId })
      .orderBy("ts.createdAt", "DESC")
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
  }

  /**
   * Get subjects by tutor with pagination
   */
  async getSubjectsByTutorPaginated(
    tutorId: string,
    page: number,
    limit: number,
  ): Promise<[TutorSubject[], number]> {
    return await this.tutorSubjectRepository
      .createQueryBuilder("ts")
      .leftJoinAndSelect("ts.tutor", "tutor")
      .leftJoinAndSelect("ts.subject", "subject")
      .where("ts.tutorId = :tutorId", { tutorId })
      .orderBy("ts.createdAt", "DESC")
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
  }

  /**
   * Get all tutor-subject assignments with pagination
   */
  async findAllPaginated(
    page: number,
    limit: number,
  ): Promise<[TutorSubject[], number]> {
    return await this.tutorSubjectRepository
      .createQueryBuilder("ts")
      .leftJoinAndSelect("ts.tutor", "tutor")
      .leftJoinAndSelect("ts.subject", "subject")
      .orderBy("ts.createdAt", "DESC")
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
  }
}
