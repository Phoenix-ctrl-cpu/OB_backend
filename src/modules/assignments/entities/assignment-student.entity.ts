import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from "typeorm";
import { User } from "@userEntities/user.entity";
import { Student } from "@userEntities/student.entity";
import { Assignment } from "@assignmentEntities/assignment.entity";

@Entity({ name: "assignment_students" })
@Unique(["assignmentId", "studentId"])
export class AssignmentStudent {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  assignmentId: string;

  @Column({ type: "uuid" })
  studentId: string;

  @Column({
    type: "varchar",
    length: 50,
    default: "active",
    enum: ["active", "pending", "completed"],
  })
  status: string;

  @Column({ type: "date", nullable: true })
  targetDate: Date;

  @Column({ type: "date", nullable: true })
  completionDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: "uuid", nullable: true })
  createdBy: string;

  @Column({ type: "uuid", nullable: true })
  updatedBy: string;

  @ManyToOne(() => Assignment, { onDelete: "CASCADE" })
  @JoinColumn({ name: "assignment_id" })
  assignment: Assignment;

  @ManyToOne(() => Student, { onDelete: "CASCADE" })
  @JoinColumn({ name: "student_id" })
  student: Student;

  @ManyToOne(() => User)
  @JoinColumn({ name: "created_by" })
  createdByUser: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: "updated_by" })
  updatedByUser: User;
}
