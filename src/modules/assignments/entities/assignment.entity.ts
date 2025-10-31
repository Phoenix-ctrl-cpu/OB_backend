import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";
import { User } from "@userEntities/user.entity";
import { AssignmentStudent } from "./assignment-student.entity";
import { AssignmentSubject } from "./assignment-subject.entity";

@Entity({ name: "assignments" })
export class Assignment {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 255 })
  title: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "int", nullable: true })
  duration: number; // duration in seconds

  @Column({ type: "uuid" })
  tutorId: string;

  @Column({
    type: "varchar",
    length: 50,
    default: "active",
    enum: ["active", "inactive", "pending"],
  })
  status: string;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  clientRate: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  tutorRate: number;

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

  @ManyToOne(() => User)
  @JoinColumn({ name: "tutor_id" })
  tutor: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: "created_by" })
  createdByUser: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: "updated_by" })
  updatedByUser: User;

  @OneToMany(
    () => AssignmentStudent,
    (assignmentStudent) => assignmentStudent.assignment,
  )
  students: AssignmentStudent[];

  @OneToMany(
    () => AssignmentSubject,
    (assignmentSubject) => assignmentSubject.assignment,
  )
  subjects: AssignmentSubject[];
}
