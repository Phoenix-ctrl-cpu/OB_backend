import { Entity, Column, ManyToOne, JoinColumn, Index } from "typeorm";
import { Role } from "./role.entity";
import { Permission } from "./permission.entity";
import { BaseEntity } from "@common/entities/base.entity";

/**
 * RolePermission entity representing the many-to-many relationship between roles and permissions
 * @class RolePermission
 */
@Entity("role_permissions")
@Index(["roleId", "permissionId"], { unique: true })
export class RolePermission extends BaseEntity {
  @Column({ type: "uuid" })
  roleId: string;

  @Column({ type: "uuid" })
  permissionId: string;

  // Relations
  @ManyToOne(() => Role, (role) => role.rolePermissions, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "role_id" })
  role: Role;

  @ManyToOne(() => Permission, (permission) => permission.rolePermissions, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "permission_id" })
  permission: Permission;
}
