import { Entity, Column, OneToMany, Index } from "typeorm";
import { RolePermission } from "./role-permission.entity";
import { BaseEntity } from "@common/entities/base.entity";

/**
 * Permission entity representing system permissions
 * @class Permission
 */
@Entity("permissions")
@Index(["name"], { unique: true })
export class Permission extends BaseEntity {
  @Column({ type: "varchar", length: 100, unique: true })
  name: string;

  @Column({ type: "boolean", default: false })
  isDeleted: boolean;

  // Relations
  @OneToMany(
    () => RolePermission,
    (rolePermission) => rolePermission.permission,
  )
  rolePermissions: RolePermission[];
}
