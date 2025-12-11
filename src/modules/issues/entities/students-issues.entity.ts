import { Column, Entity, ManyToOne, JoinColumn } from "typeorm";
import { Student } from "@userEntities/student.entity";
import { Issue } from "@issueEntities/issue.entity";
import { BaseEntity } from "@common/entities/base.entity";

@Entity({ name: "students_issues" })
export class StudentsIssues extends BaseEntity {
  @Column({ name: "student_id", type: "uuid" })
  studentId: string;

  @Column({ name: "issue_id", type: "uuid" })
  issueId: string;

  @ManyToOne(() => Student, { onDelete: "CASCADE" })
  @JoinColumn({ name: "student_id" })
  student: Student;

  @ManyToOne(() => Issue, { onDelete: "CASCADE" })
  @JoinColumn({ name: "issue_id" })
  issue: Issue;
}
