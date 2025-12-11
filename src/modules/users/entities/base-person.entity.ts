import { Column, JoinColumn, ManyToOne } from "typeorm";
import { User } from "./user.entity";
import { IsNotEmpty, IsString } from "class-validator";
import { BaseEntity } from "@common/entities/base.entity";

/**
 * Base entity class with common fields shared between Student and Parent entities
 * Extend this class to avoid duplication of common fields
 */
export abstract class BasePersonEntity extends BaseEntity {
  @Column({ name: "email", type: "varchar", length: 255, unique: true })
  email: string;

  @Column({ name: "first_name", type: "varchar", length: 100 })
  firstName: string;

  @Column({ name: "last_name", type: "varchar", length: 100 })
  lastName: string;

  @Column({ name: "street", type: "varchar", length: 255, nullable: true })
  @IsNotEmpty()
  @IsString()
  street: string;

  @Column({ name: "city", type: "varchar", length: 100, nullable: true })
  @IsNotEmpty()
  @IsString()
  city: string;

  @Column({ name: "state", type: "varchar", length: 100, nullable: true })
  @IsNotEmpty()
  @IsString()
  state: string;

  @Column({ name: "zip", type: "varchar", length: 20, nullable: true })
  @IsNotEmpty()
  @IsString()
  zip: string;

  @Column({ name: "mobile_phone", type: "varchar", length: 20, nullable: true })
  @IsNotEmpty()
  @IsString()
  mobilePhone: string;

  @Column({ name: "home_phone", type: "varchar", length: 20, nullable: true })
  @IsNotEmpty()
  @IsString()
  homePhone: string;

  @Column({ name: "is_deleted", type: "boolean", default: false })
  isDeleted: boolean;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "created_by" })
  createdByUser: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "updated_by" })
  updatedByUser: User;
}
