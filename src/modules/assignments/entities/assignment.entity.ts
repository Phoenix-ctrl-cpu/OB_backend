import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Generated,
} from "typeorm";
import { User } from "@userEntities/user.entity";
import { AssignmentStudent } from "./assignment-student.entity";
import { AssignmentSubject } from "./assignment-subject.entity";
import { BaseEntity } from "@common/entities/base.entity";

@Entity({ name: "assignments" })
export class Assignment extends BaseEntity {
  @Column({ type: "int", unique: true, name: "p_id" })
  @Generated("increment")
  pId: number;

  @Column({ type: "varchar", length: 255, nullable: true })
  title: string;

  @Column({ type: "text", nullable: true })
  description: string;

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
