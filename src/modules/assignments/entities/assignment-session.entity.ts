import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "@userEntities/user.entity";
import { Assignment } from "./assignment.entity";

export enum SessionStatus {
  SCHEDULED = "scheduled",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
  PAUSED = "paused",
}

@Entity({ name: "assignment_sessions" })
export class AssignmentSession {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  assignmentId: string;

  @Column({ type: "uuid" })
  tutorId: string;

  @Column({ type: "varchar", length: 10, nullable: true })
  date: string; // Date in YYYY-MM-DD format

  @Column({ type: "varchar", length: 5, nullable: true })
  startTime: string; // Time in HH:MM format

  @Column({ type: "varchar", length: 5, nullable: true })
  endTime: string; // Time in HH:MM format

  @Column({ type: "int", nullable: true })
  duration: number; // duration in minutes

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  payment: number; // calculated payment based on duration and tutor rate

  @Column({
    type: "enum",
    enum: SessionStatus,
    default: SessionStatus.SCHEDULED,
  })
  status: SessionStatus;

  @Column({ type: "text", nullable: true })
  notes: string;

  @Column({ type: "boolean", default: false })
  isDeleted: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: "uuid", nullable: true })
  createdBy: string;

  @Column({ type: "uuid", nullable: true })
  updatedBy: string;

  @ManyToOne(() => Assignment)
  @JoinColumn({ name: "assignment_id" })
  assignment: Assignment;

  @ManyToOne(() => User)
  @JoinColumn({ name: "tutor_id" })
  tutor: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: "created_by" })
  createdByUser: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: "updated_by" })
  updatedByUser: User;
}
