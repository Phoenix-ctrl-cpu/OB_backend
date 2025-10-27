import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomLogger } from "@logger/custom-logger";
import { UserDetails } from "@userDetailsEntities/user-details.entity";

@Injectable()
export class UserDetailsRepository {
  protected readonly logger = CustomLogger.create(UserDetailsRepository.name);
  constructor(
    @InjectRepository(UserDetails)
    private readonly userDetailsRepository: Repository<UserDetails>,
  ) {}

  async createUserDetails(
    createData: Partial<UserDetails>,
  ): Promise<UserDetails> {
    const newUserDetails = this.userDetailsRepository.create(createData);
    return await this.userDetailsRepository.save(newUserDetails);
  }

  async findById(id: string): Promise<UserDetails | null> {
    return await this.userDetailsRepository.findOne({
      where: { id },
      relations: ["user", "creator", "updater"],
    });
  }

  async findByUserId(userId: string): Promise<UserDetails | null> {
    return await this.userDetailsRepository.findOne({
      where: { userId },
      relations: ["user", "creator", "updater"],
    });
  }

  async updateUserDetails(
    id: string,
    updateData: Partial<UserDetails>,
  ): Promise<UserDetails | null> {
    await this.userDetailsRepository.update(id, updateData);
    return this.findById(id);
  }
}
