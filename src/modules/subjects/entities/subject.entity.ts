import { Column, Entity, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { User } from "@userEntities/user.entity";
import { StudentSubject } from "@subjectEntities/student-subject.entity";
import { BaseEntity } from "@common/entities/base.entity";

@Entity({ name: "subjects" })
export class Subject extends BaseEntity {
  @Column({ type: "varchar", length: 100, unique: true })
  name: string;

  @Column({ type: "boolean", default: false })
  isDeleted: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: "created_by" })
  createdByUser: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: "updated_by" })
  updatedByUser: User;

  @OneToMany(() => StudentSubject, (studentSubject) => studentSubject.subject)
  students: StudentSubject[];
}
