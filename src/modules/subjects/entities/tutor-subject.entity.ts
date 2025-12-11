import { Entity, Column, ManyToOne, JoinColumn } from "typeorm";
import { User } from "@userEntities/user.entity";
import { Subject } from "@subjectEntities/subject.entity";
import { BaseEntity } from "@common/entities/base.entity";

@Entity("tutors_subjects")
export class TutorSubject extends BaseEntity {
  @Column({ name: "tutor_id", type: "uuid" })
  tutorId: string;

  @Column({ name: "subject_id", type: "uuid" })
  subjectId: string;

  // Relations
  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: "tutor_id" })
  tutor: User;

  @ManyToOne(() => Subject, { eager: true })
  @JoinColumn({ name: "subject_id" })
  subject: Subject;

  @ManyToOne(() => User)
  @JoinColumn({ name: "created_by" })
  createdByUser?: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: "updated_by" })
  updatedByUser?: User;
}
