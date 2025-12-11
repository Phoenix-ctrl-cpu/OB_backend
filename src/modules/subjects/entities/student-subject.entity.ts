import { Entity, Column, ManyToOne, JoinColumn, Unique } from "typeorm";
import { User } from "@userEntities/user.entity";
import { Student } from "@userEntities/student.entity";
import { Subject } from "@subjectEntities/subject.entity";
import { BaseEntity } from "@common/entities/base.entity";

@Entity({ name: "students_subjects" })
@Unique(["studentId", "subjectId"])
export class StudentSubject extends BaseEntity {
  @Column({ name: "student_id", type: "uuid" })
  studentId: string;

  @Column({ name: "subject_id", type: "uuid" })
  subjectId: string;

  // Relations
  @ManyToOne(() => Student)
  @JoinColumn({ name: "student_id" })
  student: Student;

  @ManyToOne(() => Subject)
  @JoinColumn({ name: "subject_id" })
  subject: Subject;

  @ManyToOne(() => User)
  @JoinColumn({ name: "created_by" })
  createdByUser?: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: "updated_by" })
  updatedByUser?: User;
}
