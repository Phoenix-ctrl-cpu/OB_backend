import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Role } from "@permissionEntities/role.entity";

@Injectable()
export class RoleRepository {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async findAll(): Promise<Role[]> {
    return await this.roleRepository.find({
      where: { isDeleted: false },
      order: { name: "ASC" },
    });
  }

  async findById(id: string): Promise<Role | null> {
    return await this.roleRepository.findOne({
      where: { id, isDeleted: false },
    });
  }

  async findByName(name: string): Promise<Role | null> {
    return await this.roleRepository.findOne({
      where: { name, isDeleted: false },
    });
  }

  async createRole(data: Partial<Role>): Promise<Role> {
    const role = this.roleRepository.create(data);
    return await this.roleRepository.save(role);
  }

  async updateRole(id: string, data: Partial<Role>): Promise<Role | null> {
    await this.roleRepository.update(id, data);
    return this.findById(id);
  }

  async deleteRole(id: string): Promise<void> {
    await this.roleRepository.update(id, { isDeleted: true });
  }

  async getRoleCount(): Promise<{
    total: number;
    active: number;
    deleted: number;
  }> {
    const [total, active, deleted] = await Promise.all([
      this.roleRepository.count(),
      this.roleRepository.count({ where: { isDeleted: false } }),
      this.roleRepository.count({ where: { isDeleted: true } }),
    ]);

    return { total, active, deleted };
  }
}
