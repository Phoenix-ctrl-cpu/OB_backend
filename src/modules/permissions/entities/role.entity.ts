import { Entity, Column, OneToMany, Index } from "typeorm";
import { RolePermission } from "./role-permission.entity";
import { UserRole } from "./user-role.entity";
import { BaseEntity } from "@common/entities/base.entity";

/**
 * Role entity representing user roles in the system
 * @class Role
 */
@Entity("roles")
@Index(["name"], { unique: true })
export class Role extends BaseEntity {
  @Column({ type: "varchar", length: 50, unique: true })
  name: string;

  @Column({ type: "boolean", default: false })
  isDeleted: boolean;

  // Relations
  @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role)
  rolePermissions: RolePermission[];

  @OneToMany(() => UserRole, (userRole) => userRole.role)
  userRoles: UserRole[];
}
