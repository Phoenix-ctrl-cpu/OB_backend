import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { Subject } from "@subjectEntities/subject.entity";
import { BasePaginatedRepository } from "../../../common/repositories/base-paginated.repository";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";
import { PaginationConfig } from "@common/config/pagination.config";

@Injectable()
export class SubjectRepository extends BasePaginatedRepository<Subject> {
  protected readonly logger = CustomLogger.create(SubjectRepository.name);
  protected readonly entityName = "subject";
  protected readonly searchField: keyof Subject = "name";

  constructor(
    @InjectRepository(Subject)
    protected readonly repository: Repository<Subject>,
  ) {
    super();
  }

  // Expose subjectRepository for backward compatibility with existing code
  private get subjectRepository(): Repository<Subject> {
    return this.repository;
  }

  async createSubject(createData: Partial<Subject>): Promise<Subject> {
    this.logger.debug(
      `Creating subject with data: ${JSON.stringify({
        name: createData.name,
        createdBy: createData.createdBy,
      })}`,
    );
    const newSubject = this.subjectRepository.create(createData);
    const savedSubject = await this.subjectRepository.save(newSubject);
    this.logger.debug(
      `Subject created successfully with ID: ${savedSubject.id}`,
    );
    return savedSubject;
  }

  async findAll(): Promise<Subject[]> {
    this.logger.debug("Fetching all non-deleted subjects with relations");
    const subjects = await this.subjectRepository.find({
      where: { isDeleted: false },
      relations: ["createdByUser", "updatedByUser"],
    });
    this.logger.debug(`Retrieved ${subjects.length} subjects from database`);
    return subjects;
  }

  async findById(id: string): Promise<Subject | null> {
    this.logger.debug(`Finding subject by ID: ${id}`);
    const subject = await this.subjectRepository.findOne({
      where: { id, isDeleted: false },
    });
    const subjectName = subject?.name;
    const lookupResult = subjectName ? `Found - ${subjectName}` : "Not found";
    this.logger.debug(`Subject lookup result: ${lookupResult}`);
    return subject;
  }

  async updateSubject(
    id: string,
    updateData: Partial<Subject>,
  ): Promise<Subject | null> {
    this.logger.debug(
      `Updating subject with ID: ${id} with data: ${JSON.stringify({
        name: updateData.name,
        updatedBy: updateData.updatedBy,
      })}`,
    );
    await this.subjectRepository.update(id, updateData);
    this.logger.debug(`Subject update completed, fetching updated subject`);
    return this.findById(id);
  }

  async deleteSubject(id: string): Promise<void> {
    await this.subjectRepository.update(id, { isDeleted: true });
  }

  async hardDeleteSubject(id: string): Promise<void> {
    this.logger.debug(`Hard deleting subject with ID: ${id}`);
    await this.subjectRepository.delete(id);
    this.logger.debug(`Subject with ID: ${id} has been permanently deleted`);
  }

  async findByName(name: string): Promise<Subject | null> {
    // Case-insensitive search for duplicate detection
    const trimmedName = name.trim();
    this.logger.debug(`
      Finding subject by name (case-insensitive): "${trimmedName}"
      `);
    const subject = await this.subjectRepository
      .createQueryBuilder("subject")
      .where("LOWER(subject.name) = LOWER(:name)", { name: trimmedName })
      .andWhere("subject.isDeleted = :isDeleted", { isDeleted: false })
      .getOne();
    const subjectName = subject?.name;
    const nameLookupResult = subjectName
      ? `Found - ${subjectName}`
      : "Not found";
    this.logger.debug(`Subject name lookup result: ${nameLookupResult}`);
    return subject;
  }

  async findAndCountPaginated(
    queryDto: BaseSearchPaginationDto,
  ): Promise<[Subject[], number]> {
    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;
    const sortBy = queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY;
    const sortOrder = queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER;
    const searchParam = queryDto.searchParam;

    return this.baseFindAndCountPaginated(
      page,
      limit,
      sortBy,
      sortOrder,
      searchParam,
    );
  }
}
