import { Column, Entity, ManyToOne, JoinColumn, Generated } from "typeorm";
import { User } from "@userEntities/user.entity";
import { Assignment } from "./assignment.entity";
import { BaseEntity } from "@common/entities/base.entity";

export enum SessionStatus {
  SCHEDULED = "scheduled",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
  PAUSED = "paused",
}

@Entity({ name: "assignment_sessions" })
export class AssignmentSession extends BaseEntity {
  @Column({ type: "int", unique: true, name: "p_id" })
  @Generated("increment")
  pId: number;

  @Column({ type: "uuid" })
  assignmentId: string;

  @Column({ type: "uuid" })
  tutorId: string;

  @Column({ type: "date", nullable: true })
  date: Date; // Date type in PostgreSQL

  @Column({ type: "varchar", length: 5, nullable: true })
  startTime: string; // Time in HH:MM format

  @Column({ type: "varchar", length: 5, nullable: true })
  endTime: string; // Time in HH:MM format

  @Column({ type: "int", nullable: true })
  duration: number; // duration in minutes

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  clientPayment: number; // calculated payment based on duration and client rate

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  tutorPayment: number; // calculated payment based on duration and tutor rate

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
