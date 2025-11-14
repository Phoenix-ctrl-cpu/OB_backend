import { Injectable } from "@nestjs/common";
import { Repository, ILike, FindManyOptions } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { Email } from "@emailEntities/email.entity";
import { JwtUser } from "@common/types/jwt-user.type";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";
import { PaginationConfig } from "@common/config/pagination.config";

@Injectable()
export class EmailRepository {
  protected readonly logger = CustomLogger.create(EmailRepository.name);
  constructor(
    @InjectRepository(Email)
    private readonly emailRepository: Repository<Email>,
  ) {}

  async createEmail(createData: Partial<Email>): Promise<Email> {
    const newEmail = this.emailRepository.create(createData);
    return await this.emailRepository.save(newEmail);
  }

  async findAll(): Promise<Email[]> {
    return await this.emailRepository.find({
      relations: ["creator", "updater"],
    });
  }

  async findById(id: string): Promise<Email | null> {
    return await this.emailRepository.findOne({
      where: { id: id },
      relations: ["creator", "updater"],
    });
  }

  async updateEmail(
    id: string,
    updateData: Partial<Email>,
    currentUser: JwtUser,
  ): Promise<Email | null> {
    updateData["updatedBy"] = currentUser.sub;
    await this.emailRepository.update(id, updateData);
    return this.findById(id);
  }

  async deleteEmail(id: string): Promise<void> {
    await this.emailRepository.delete(id);
  }

  async findByRecipients(recipients: string): Promise<Email[]> {
    return await this.emailRepository.find({
      where: { recipients },
      relations: ["creator", "updater"],
    });
  }

  async findBySource(source: string): Promise<Email[]> {
    return await this.emailRepository.find({
      where: { source },
      relations: ["creator", "updater"],
    });
  }

  async findAndCountPaginated(
    queryDto: BaseSearchPaginationDto,
  ): Promise<[Email[], number]> {
    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;
    const sortBy = queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY;
    const sortOrder = queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER;
    const searchParam = queryDto.searchParam;

    const skip = (page - 1) * limit;
    const order = {};
    order[sortBy] = sortOrder;

    // Build where clause with search parameter
    const baseConditions = {};

    let whereConditions: FindManyOptions<Email>["where"] = baseConditions;

    // Add search condition if provided - search in subject, recipients, and source fields
    if (searchParam?.trim()) {
      whereConditions = [
        {
          ...baseConditions,
          subject: ILike(`%${searchParam.trim()}%`),
        },
        {
          ...baseConditions,
          recipients: ILike(`%${searchParam.trim()}%`),
        },
        {
          ...baseConditions,
          source: ILike(`%${searchParam.trim()}%`),
        },
      ];
    }

    const findOptions: FindManyOptions<Email> = {
      skip,
      take: limit,
      order,
      where: whereConditions,
    };

    return await this.emailRepository.findAndCount(findOptions);
  }
}
