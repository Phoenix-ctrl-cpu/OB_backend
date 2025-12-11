import { Column, Entity, OneToMany } from "typeorm";
import { StudentParent } from "./student-parent.entity";
import { AssignmentStudent } from "@assignmentEntities/assignment-student.entity";
import { StudentsIssues } from "@issueEntities/students-issues.entity";
import { StudentSubject } from "@subjectEntities/student-subject.entity";
import { IsNotEmpty, IsString } from "class-validator";
import { StudentStatus, Gender } from "@common/enums/student.enum";
import { BasePersonEntity } from "./base-person.entity";

@Entity({ name: "students" })
export class Student extends BasePersonEntity {
  @Column({ name: "school", type: "varchar", length: 255, nullable: true })
  @IsNotEmpty()
  @IsString()
  school: string;

  @Column({ name: "grade", type: "varchar", length: 50, nullable: true })
  @IsNotEmpty()
  @IsString()
  grade: string;

  @Column({ type: "enum", enum: Gender, default: Gender.PREFER_NOT_TO_SAY })
  gender: Gender;

  @Column({ name: "notes", type: "text", nullable: true })
  @IsNotEmpty()
  @IsString()
  notes: string;

  @Column({ name: "graduation_year", type: "smallint", nullable: true })
  graduationYear: number | null;

  @Column({
    type: "enum",
    enum: StudentStatus,
    default: StudentStatus.ACTIVE,
  })
  status: StudentStatus;

  @OneToMany(() => StudentParent, (studentParent) => studentParent.student)
  studentParents: StudentParent[];

  @OneToMany(
    () => AssignmentStudent,
    (assignmentStudent) => assignmentStudent.student,
  )
  assignments: AssignmentStudent[];

  @OneToMany(() => StudentsIssues, (studentsIssues) => studentsIssues.student)
  issues: StudentsIssues[];

  @OneToMany(() => StudentSubject, (studentSubject) => studentSubject.student)
  subjects: StudentSubject[];
}
