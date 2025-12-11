import { Entity, Column } from "typeorm";
import { BaseEntity } from "@common/entities/base.entity";

@Entity("roles")
export class Role extends BaseEntity {
  @Column({ name: "name", type: "varchar", length: 50, unique: true })
  name: string;

  @Column({ name: "is_deleted", type: "boolean", default: false })
  isDeleted: boolean;
}
