import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "../../../modules/users/entities/user.entity";
import { Subject } from "./subject.entity";

@Entity("tutors_subjects")
export class TutorSubject {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "tutor_id", type: "uuid" })
  tutorId: string;

  @Column({ name: "subject_id", type: "uuid" })
  subjectId: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  @Column({ name: "created_by", type: "uuid", nullable: true })
  createdBy?: string;

  @Column({ name: "updated_by", type: "uuid", nullable: true })
  updatedBy?: string;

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
