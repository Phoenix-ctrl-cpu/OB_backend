import { Injectable } from "@nestjs/common";
import { Repository, ILike, FindManyOptions } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { Subject } from "@subjectEntities/subject.entity";

@Injectable()
export class SubjectRepository {
  protected readonly logger = CustomLogger.create(SubjectRepository.name);

  constructor(
    @InjectRepository(Subject)
    private readonly subjectRepository: Repository<Subject>,
  ) {}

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

  async findByName(name: string): Promise<Subject | null> {
    this.logger.debug(`Finding subject by name: "${name}" (case-insensitive)`);
    const subject = await this.subjectRepository.findOne({
      where: {
        name: ILike(name), // Case-insensitive search
        isDeleted: false,
      },
    });
    const subjectName = subject?.name;
    const nameLookupResult = subjectName
      ? `Found - ${subjectName}`
      : "Not found";
    this.logger.debug(`Subject name lookup result: ${nameLookupResult}`);
    return subject;
  }

  async findAndCountPaginated(
    page: number,
    limit: number,
    sortBy: string,
    sortOrder: "ASC" | "DESC",
    searchParam?: string,
  ): Promise<[Subject[], number]> {
    this.logger.debug(
      `Starting paginated subject query with params: ${JSON.stringify({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam: searchParam || "none",
      })}`,
    );

    const skip = (page - 1) * limit;
    const order = {};
    order[sortBy] = sortOrder;

    this.logger.debug(
      `Calculated skip: ${skip}, order: ${JSON.stringify(order)}`,
    );

    // Build where clause with search parameter
    const baseConditions = {
      isDeleted: false,
    };
    this.logger.debug(`Base conditions: ${JSON.stringify(baseConditions)}`);

    let whereConditions: FindManyOptions<Subject>["where"] = baseConditions;

    // Add search condition if provided
    const trimmedSearchParam = searchParam?.trim();
    if (trimmedSearchParam) {
      this.logger.debug(
        `Adding search conditions for: "${trimmedSearchParam}"`,
      );
      whereConditions = {
        ...baseConditions,
        name: ILike(`%${trimmedSearchParam}%`),
      };
      this.logger.debug(`Search conditions applied to name field`);
    } else {
      this.logger.debug(
        "No search parameter provided, using base conditions only",
      );
    }

    const findOptions: FindManyOptions<Subject> = {
      skip,
      take: limit,
      order,
      where: whereConditions,
    };

    this.logger.debug(
      `Executing findAndCount with options: ${JSON.stringify({
        skip: findOptions.skip,
        take: findOptions.take,
        order: findOptions.order,
      })}`,
    );

    const result = await this.subjectRepository.findAndCount(findOptions);
    this.logger.debug(
      `Query completed. Found ${result[0].length} subjects out of ${result[1]} total`,
    );

    return result;
  }
}
