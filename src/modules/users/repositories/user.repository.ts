import { Injectable } from "@nestjs/common";
import { Repository, In } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { User } from "@userEntities/user.entity";
import { UserType, UserStatus } from "@common/enums/user.enums";
import { UserSearchPaginationDto } from "@common/dto/pagination.dto";
import { PaginationConfig } from "@common/config/pagination.config";

@Injectable()
export class UserRepository {
  protected readonly logger = CustomLogger.create(UserRepository.name);
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createUser(createData: Partial<User>): Promise<User> {
    const newUser = this.userRepository.create(createData);
    return await this.userRepository.save(newUser);
  }

  async findAll(): Promise<User[]> {
    return await this.userRepository.find();
  }

  async findById(id: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { id: id },
      relations: ["userDetails"],
    });
  }

  async findByIds(ids: string[]): Promise<User[]> {
    if (ids.length === 0) {
      return [];
    }
    const users = await this.userRepository.find({ where: { id: In(ids) } });
    return users;
  }

  async updateUser(
    id: string,
    updateData: Partial<User>,
  ): Promise<User | null> {
    await this.userRepository.update(id, updateData);
    return this.findById(id);
  }

  async deleteUser(id: string): Promise<void> {
    await this.userRepository.delete(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
    });
  }

  async findByResetToken(resetToken: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { resetToken } });
  }

  async updateUserStatusNew(
    id: string,
    status: UserStatus,
    updatedBy?: string,
  ): Promise<User | null> {
    const updateData: Partial<User> = { status };
    if (updatedBy) {
      updateData.updatedBy = updatedBy;
    }
    await this.userRepository.update(id, updateData);
    return this.findById(id);
  }

  async trackUserLogin(id: string, ipAddress: string): Promise<User | null> {
    const user = await this.findById(id);
    if (!user) return null;

    const updateData: Partial<User> = {
      signInCount: user.signInCount + 1,
      lastSignInAt: user.currentSignInAt || user.lastSignInAt,
      lastSignInIp: user.currentSignInIp || user.lastSignInIp,
      currentSignInAt: new Date(),
      currentSignInIp: ipAddress,
    };

    await this.userRepository.update(id, updateData);
    return this.findById(id);
  }

  async softDeleteUser(id: string, deletedBy?: string): Promise<User | null> {
    const updateData: Partial<User> = { isDeleted: true };
    if (deletedBy) {
      updateData.updatedBy = deletedBy;
    }
    await this.userRepository.update(id, updateData);
    return this.findById(id);
  }

  async findActiveUsers(): Promise<User[]> {
    return await this.userRepository.find({
      where: {
        isDeleted: false,
        status: UserStatus.ACTIVE,
      },
    });
  }

  async findByType(type: UserType): Promise<User[]> {
    return await this.userRepository.find({
      where: {
        type,
        isDeleted: false,
      },
    });
  }

  async updateResetToken(
    id: string,
    resetToken: string,
    resetTokenExpiry: Date,
  ): Promise<User | null> {
    await this.userRepository.update(id, { resetToken, resetTokenExpiry });
    return this.findById(id);
  }

  async clearResetToken(id: string): Promise<User | null> {
    await this.userRepository.update(id, {
      resetToken: null,
      resetTokenExpiry: null,
    });
    return this.findById(id);
  }

  async clearLoginTracking(id: string, user: User): Promise<void> {
    const updateData: Partial<User> = {
      currentSignInAt: null,
      currentSignInIp: null,
    };
    if (user.currentSignInAt) {
      updateData.lastSignInAt = user.currentSignInAt;
    }
    if (user.currentSignInIp) {
      updateData.lastSignInIp = user.currentSignInIp;
    }

    await this.userRepository.update(id, updateData);
  }

  async findAndCountPaginated(
    queryDto: UserSearchPaginationDto,
  ): Promise<[User[], number]> {
    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;
    const sortBy = queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY;
    const sortOrder = queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER;
    const { searchParam, type, status, createdFrom, createdTo } = queryDto;

    this.logger.debug(
      `Starting paginated user query with params: ${JSON.stringify({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam: searchParam || "none",
        type: type || "none",
        status: status || "none",
        createdFrom: createdFrom || "none",
        createdTo: createdTo || "none",
      })}`,
    );

    const skip = (page - 1) * limit;

    // Use query builder to support full name search
    const queryBuilder = this.userRepository
      .createQueryBuilder("user")
      .where("user.isDeleted = :isDeleted", { isDeleted: false });

    // Add type filter if provided
    if (type) {
      queryBuilder.andWhere("user.type = :type", { type });
      this.logger.debug(`Added type filter: ${type}`);
    }

    // Add status filter if provided (default to ACTIVE if not specified)
    if (status) {
      queryBuilder.andWhere("user.status = :status", { status });
      this.logger.debug(`Added status filter: ${status}`);
    }

    // Add date range filters if provided
    if (createdFrom && createdTo) {
      queryBuilder.andWhere(
        "user.createdAt BETWEEN :createdFrom AND :createdTo",
        {
          createdFrom: new Date(createdFrom),
          createdTo: new Date(createdTo + "T23:59:59.999Z"),
        },
      );
      this.logger.debug(
        `Added date range filter: ${createdFrom} to ${createdTo}`,
      );
    } else if (createdFrom) {
      queryBuilder.andWhere("user.createdAt >= :createdFrom", {
        createdFrom: new Date(createdFrom),
      });
      this.logger.debug(`Added date from filter: ${createdFrom}`);
    } else if (createdTo) {
      queryBuilder.andWhere("user.createdAt <= :createdTo", {
        createdTo: new Date(createdTo + "T23:59:59.999Z"),
      });
      this.logger.debug(`Added date to filter: ${createdTo}`);
    }

    // Apply search parameter across user fields including full name
    const trimmedSearch = searchParam?.trim();
    if (trimmedSearch) {
      const searchTerm = `%${trimmedSearch}%`;
      const nameParts = trimmedSearch
        .split(" ")
        .filter((part) => part.length > 0);
      this.logger.debug(`Adding search conditions for: "${trimmedSearch}"`);
      if (nameParts.length > 1) {
        queryBuilder.andWhere(
          "(user.firstName ILIKE :part1 AND user.lastName ILIKE :part2 OR user.firstName ILIKE :part2 AND user.lastName ILIKE :part1 OR user.firstName ILIKE :searchParam OR user.lastName ILIKE :searchParam OR user.email ILIKE :searchParam)",
          {
            searchParam: searchTerm,
            part1: `%${nameParts[0]}%`,
            // part2: `%${nameParts[1]}%`,
            part2: `%${nameParts.at(-1)}%`,
          },
        );
      } else {
        queryBuilder.andWhere(
          "(user.firstName ILIKE :searchParam OR user.lastName ILIKE :searchParam OR user.email ILIKE :searchParam)",
          { searchParam: searchTerm },
        );
      }
      this.logger.debug(
        `Search conditions applied across firstName, lastName, email, and full name`,
      );
    } else {
      this.logger.debug(
        "No search parameter provided, using base conditions only",
      );
    }

    // Apply sorting
    const allowedSortBy = new Set([
      "id",
      "firstName",
      "lastName",
      "email",
      "createdAt",
      "status",
      "type",
    ]);
    const primarySort = allowedSortBy.has(sortBy) ? sortBy : "createdAt";

    if (!allowedSortBy.has(sortBy)) {
      this.logger.warn(
        `Invalid sort key received: ${sortBy}. Defaulting to 'createdAt'.`,
      );
    }
    queryBuilder
      .orderBy(`user.${primarySort}`, sortOrder)
      .addOrderBy("user.id", "ASC");

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    this.logger.debug(
      `Executing findAndCount with skip: ${skip}, take: ${limit}`,
    );

    const [results, total] = await queryBuilder.getManyAndCount();
    this.logger.debug(
      `Query completed. Found ${results.length} users out of ${total} total`,
    );

    return [results, total];
  }

  async findTutorsWithDetailsPaginated(
    page: number,
    limit: number,
    sortBy: string,
    sortOrder: "ASC" | "DESC",
    searchParam?: string,
    status?: UserStatus,
  ): Promise<[User[], number]> {
    this.logger.debug(
      `Starting paginated tutor query with filters: ${JSON.stringify({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam: searchParam || "none",
        status: status || "none",
      })}`,
    );

    const skip = (page - 1) * limit;

    // Build the query with user_details join using relation
    const queryBuilder = this.userRepository
      .createQueryBuilder("user")
      .leftJoinAndSelect("user.userDetails", "userDetails")
      .where("user.type = :type", { type: UserType.TUTOR })
      .andWhere("user.isDeleted = :isDeleted", { isDeleted: false });

    // Apply status filter if specified
    if (status) {
      queryBuilder.andWhere("user.status = :status", { status });
    }

    // Apply search parameter across user fields including full name
    const trimmedSearch = searchParam?.trim();
    if (trimmedSearch) {
      const likeSearch = `%${trimmedSearch}%`;
      const nameParts = trimmedSearch
        .split(" ")
        .filter((part) => part.length > 0);
      if (nameParts.length > 1) {
        queryBuilder.andWhere(
          "(user.firstName ILIKE :part1 AND user.lastName ILIKE :part2 OR user.firstName ILIKE :part2 AND user.lastName ILIKE :part1 OR user.firstName ILIKE :likeSearch OR user.lastName ILIKE :likeSearch OR user.email ILIKE :likeSearch)",
          {
            likeSearch,
            part1: `%${nameParts[0]}%`,
            // part2: `%${nameParts[1]}%`,
            part2: `%${nameParts.at(-1)}%`,
          },
        );
      } else {
        queryBuilder.andWhere(
          "(user.firstName ILIKE :likeSearch OR user.lastName ILIKE :likeSearch OR user.email ILIKE :likeSearch)",
          {
            likeSearch,
          },
        );
      }
    }

    // Apply sorting (validate before applying)
    const allowedSortBy = new Set([
      "id",
      "email",
      "firstName",
      "lastName",
      "status",
      "createdAt",
      "updatedAt",
    ]);
    const sortKey = allowedSortBy.has(sortBy) ? sortBy : "createdAt";
    if (!allowedSortBy.has(sortBy)) {
      this.logger.warn(`
        Invalid sort key received: ${sortBy}. Defaulting to 'createdAt'.`);
    }
    queryBuilder.orderBy(`user.${sortKey}`, sortOrder);

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    // Get count and results
    const [results, total] = await queryBuilder.getManyAndCount();

    this.logger.debug(
      `Query completed. Found ${results.length} tutors out of ${total} total`,
    );

    return [results, total];
  }

  /**
   * Global search method for users (tutors)
   * Searches by firstName, lastName, full name (firstName + lastName), or email
   * For multi-word searches: Uses EXACT matching for firstName and lastName
   * Also searches in email field with the full search string
   * Only returns users of type TUTOR
   */
  async globalSearch(searchQuery: string): Promise<User[]> {
    if (!searchQuery || searchQuery.trim() === "") {
      return [];
    }

    const trimmedQuery = searchQuery.trim();
    const queryBuilder = this.userRepository
      .createQueryBuilder("user")
      .where("user.isDeleted = :isDeleted", { isDeleted: false })
      .andWhere("user.type = :type", { type: UserType.TUTOR });

    // Check if search query contains multiple words (potential full name search)
    const words = trimmedQuery.split(/\s+/).filter((word) => word.length > 0);

    if (words.length >= 2) {
      // Multi-word search with EXACT matching for firstName and lastName
      // Search in:
      // 1. EXACT firstName match with first word AND EXACT lastName match with last word
      // 2. EXACT firstName match with last word AND EXACT lastName match with first word (reverse)
      // 3. Full name concatenation (partial match for flexibility)
      // 4. Full search string in email (partial match)
      queryBuilder.andWhere(
        `(
          (LOWER(user.firstName) = LOWER(:firstWord))
          AND (LOWER(user.lastName) = LOWER(:lastWord))
          OR user.email ILIKE :email
        )`,
        {
          firstWord: words[0],
          lastWord: words.at(-1),
          fullName: `%${trimmedQuery}%`,
          email: `%${trimmedQuery}%`,
        },
      );
    } else {
      // Single word search: search in firstName, lastName, or email
      queryBuilder.andWhere(
        `(
          user.firstName ILIKE :searchQuery
          OR user.lastName ILIKE :searchQuery
          OR user.email ILIKE :searchQuery
        )`,
        { searchQuery: `%${trimmedQuery}%` },
      );
    }

    return queryBuilder.getMany();
  }
}
