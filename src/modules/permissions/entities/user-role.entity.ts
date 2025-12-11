import { Entity, Column, ManyToOne, JoinColumn, Index } from "typeorm";
import { User } from "@userEntities/user.entity";
import { Role } from "./role.entity";
import { BaseEntity } from "@common/entities/base.entity";

/**
 * UserRole entity representing the many-to-many relationship between users and roles
 * @class UserRole
 */
@Entity("user_roles")
@Index(["userId", "roleId"], { unique: true })
export class UserRole extends BaseEntity {
  @Column({ type: "uuid", name: "user_id" })
  userId: string;

  @Column({ type: "uuid", name: "role_id" })
  roleId: string;

  // Relations
  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @ManyToOne(() => Role, (role) => role.userRoles, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "role_id" })
  role: Role;
}
