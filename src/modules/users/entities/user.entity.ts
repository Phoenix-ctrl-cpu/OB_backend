import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToOne,
} from "typeorm";
import { UserType, UserStatus } from "@common/enums/user.enums";
import { UserDetails } from "@userDetailsEntities/user-details.entity";

@Entity({ name: "users" })
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email: string;

  @Column({ name: "password_hash", type: "text" })
  password: string;

  @Column({ name: "first_name", type: "varchar", length: 100 })
  firstName: string;

  @Column({ name: "last_name", type: "varchar", length: 100 })
  lastName: string;

  @Column({
    type: "enum",
    enum: UserType,
    default: UserType.TUTOR,
  })
  type: UserType;

  @Column({
    type: "enum",
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  // Login tracking fields
  @Column({ name: "sign_in_count", type: "int", default: 0 })
  signInCount: number;

  @Column({ name: "current_sign_in_at", type: "timestamptz", nullable: true })
  currentSignInAt: Date;

  @Column({ name: "last_sign_in_at", type: "timestamptz", nullable: true })
  lastSignInAt: Date;

  @Column({
    name: "current_sign_in_ip",
    type: "varchar",
    length: 50,
    nullable: true,
  })
  currentSignInIp: string;

  @Column({
    name: "last_sign_in_ip",
    type: "varchar",
    length: 50,
    nullable: true,
  })
  lastSignInIp: string;

  @Column({ name: "is_deleted", type: "boolean", default: false })
  isDeleted: boolean;

  @Column({ name: "created_by", type: "uuid", nullable: true })
  createdBy: string;

  @Column({ name: "updated_by", type: "uuid", nullable: true })
  updatedBy: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  resetToken: string;

  @Column({ type: "timestamp", nullable: true })
  resetTokenExpiry: Date;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  // Relations
  @OneToOne(() => UserDetails, (userDetails) => userDetails.user)
  userDetails: UserDetails;
}
