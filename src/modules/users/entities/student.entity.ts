import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToMany,
  JoinColumn,
  ManyToOne,
} from "typeorm";
import { User } from "./user.entity";
import { StudentParent } from "./student-parent.entity";
import { AssignmentStudent } from "@assignmentEntities/assignment-student.entity";
import { StudentsIssues } from "@issueEntities/students-issues.entity";
import { StudentSubject } from "@subjectEntities/student-subject.entity";
import { IsNotEmpty, IsString } from "class-validator";
import { StudentStatus, Gender } from "@common/enums/student.enum";

@Entity({ name: "students" })
export class Student {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "email", type: "varchar", length: 255, unique: true })
  email: string;

  @Column({ name: "first_name", type: "varchar", length: 100 })
  firstName: string;

  @Column({ name: "last_name", type: "varchar", length: 100 })
  lastName: string;

  @Column({ name: "street", type: "varchar", length: 255, nullable: true })
  @IsNotEmpty()
  @IsString()
  street: string;

  @Column({ name: "city", type: "varchar", length: 100, nullable: true })
  @IsNotEmpty()
  @IsString()
  city: string;

  @Column({ name: "state", type: "varchar", length: 100, nullable: true })
  @IsNotEmpty()
  @IsString()
  state: string;

  @Column({ name: "zip", type: "varchar", length: 20, nullable: true })
  @IsNotEmpty()
  @IsString()
  zip: string;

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

  @Column({ name: "mobile_phone", type: "varchar", length: 20, nullable: true })
  @IsNotEmpty()
  @IsString()
  mobilePhone: string;

  @Column({ name: "home_phone", type: "varchar", length: 20, nullable: true })
  @IsNotEmpty()
  @IsString()
  homePhone: string;

  @Column({ name: "date_of_birth", type: "date", nullable: true })
  @IsNotEmpty()
  dateOfBirth: Date;

  @Column({
    type: "enum",
    enum: StudentStatus,
    default: StudentStatus.ACTIVE,
  })
  status: StudentStatus;

  @Column({ name: "is_deleted", type: "boolean", default: false })
  isDeleted: boolean;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  @Column({ name: "created_by", type: "uuid", nullable: true })
  createdBy: string;

  @Column({ name: "updated_by", type: "uuid", nullable: true })
  updatedBy: string;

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

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "created_by" })
  createdByUser: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "updated_by" })
  updatedByUser: User;
}
