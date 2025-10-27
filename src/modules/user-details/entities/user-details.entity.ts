import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";
import { Gender } from "../../../common/enums/user.enums";

@Entity({ name: "user_details" })
export class UserDetails {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "user_id", type: "uuid" })
  userId: string;

  // Personal info
  @Column({ type: "enum", enum: Gender, nullable: true })
  gender: Gender;

  @Column({ name: "date_of_birth", type: "date", nullable: true })
  dateOfBirth: Date;

  @Column({
    name: "secondary_email",
    type: "varchar",
    length: 255,
    nullable: true,
  })
  secondaryEmail: string;

  @Column({ name: "mobile_phone", type: "varchar", length: 20, nullable: true })
  mobilePhone: string;

  @Column({ name: "home_phone", type: "varchar", length: 20, nullable: true })
  homePhone: string;

  @Column({ name: "work_phone", type: "varchar", length: 20, nullable: true })
  workPhone: string;

  // Address info
  @Column({ type: "varchar", length: 255, nullable: true })
  street: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  city: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  state: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  zip: string;

  // Academic info (tutor/students)
  @Column({ name: "high_school", type: "varchar", length: 255, nullable: true })
  highSchool: string;

  @Column({
    name: "undergrad_university",
    type: "varchar",
    length: 255,
    nullable: true,
  })
  undergradUniversity: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  major: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  minor: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  school: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  grade: string;

  // Tutoring info
  @Column({
    name: "hourly_rate",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: true,
  })
  hourlyRate: number;

  // Students notes
  @Column({ type: "text", nullable: true })
  notes: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  @Column({ name: "created_by", type: "uuid", nullable: true })
  createdBy: string;

  @Column({ name: "updated_by", type: "uuid", nullable: true })
  updatedBy: string;

  // Relations
  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "created_by" })
  creator: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "updated_by" })
  updater: User;
}
