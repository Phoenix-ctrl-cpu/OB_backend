import { Column, Entity, ManyToOne, JoinColumn, Unique } from "typeorm";
import { User } from "./user.entity";
import { Student } from "./student.entity";
import { Parent } from "./parent.entity";
import { BaseEntity } from "@common/entities/base.entity";

@Entity({ name: "student_parents" })
@Unique(["studentId", "parentId"])
export class StudentParent extends BaseEntity {
  @Column({ name: "student_id", type: "uuid" })
  studentId: string;

  @Column({ name: "parent_id", type: "uuid" })
  parentId: string;

  @ManyToOne(() => Student, { onDelete: "CASCADE" })
  @JoinColumn({ name: "student_id" })
  student: Student;

  @ManyToOne(() => Parent, { onDelete: "CASCADE" })
  @JoinColumn({ name: "parent_id" })
  parent: Parent;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "created_by" })
  createdByUser: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "updated_by" })
  updatedByUser: User;
}
