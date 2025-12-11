import { Injectable } from "@nestjs/common";
import {
  Repository,
  ILike,
  FindManyOptions,
  Between,
  MoreThanOrEqual,
  LessThanOrEqual,
  FindOperator,
} from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Email } from "@emailEntities/email.entity";
import { JwtUser } from "@common/types/jwt-user.type";
import { BaseSearchPaginationDto } from "@common/dto/pagination.dto";
import { PaginationConfig } from "@common/config/pagination.config";
import { EmailSearchDto } from "../dto/email.dto";

@Injectable()
export class EmailRepository {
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

  async findAndCountWithFilters(
    queryDto: EmailSearchDto,
  ): Promise<[Email[], number]> {
    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;
    const sortBy = queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY;
    const sortOrder = queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER;

    const skip = (page - 1) * limit;
    const order = {};
    order[sortBy] = sortOrder;

    // Build where clause with specific field filters
    const whereConditions: Record<string, FindOperator<string | Date>> = {};

    // Add individual field filters
    if (queryDto.recipients?.trim()) {
      whereConditions.recipients = ILike(`%${queryDto.recipients.trim()}%`);
    }

    if (queryDto.subject?.trim()) {
      whereConditions.subject = ILike(`%${queryDto.subject.trim()}%`);
    }

    if (queryDto.body?.trim()) {
      whereConditions.body = ILike(`%${queryDto.body.trim()}%`);
    }

    if (queryDto.source?.trim()) {
      whereConditions.source = ILike(`%${queryDto.source.trim()}%`);
    }

    // Add date range filters for createdAt (Sent At)
    if (queryDto.sentFrom && queryDto.sentTo) {
      // Both dates provided - use Between
      const startDate = new Date(queryDto.sentFrom);
      startDate.setHours(0, 0, 0, 0); // Start of day

      const endDate = new Date(queryDto.sentTo);
      endDate.setHours(23, 59, 59, 999); // End of day

      whereConditions.createdAt = Between(startDate, endDate);
    } else if (queryDto.sentFrom) {
      // Only from date provided
      const startDate = new Date(queryDto.sentFrom);
      startDate.setHours(0, 0, 0, 0);
      whereConditions.createdAt = MoreThanOrEqual(startDate);
    } else if (queryDto.sentTo) {
      // Only to date provided
      const endDate = new Date(queryDto.sentTo);
      endDate.setHours(23, 59, 59, 999);
      whereConditions.createdAt = LessThanOrEqual(endDate);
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
