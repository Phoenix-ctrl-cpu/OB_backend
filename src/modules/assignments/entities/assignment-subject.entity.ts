import { Column, Entity, ManyToOne, JoinColumn, Unique } from "typeorm";
import { User } from "@userEntities/user.entity";
import { Assignment } from "@assignmentEntities/assignment.entity";
import { Subject } from "@subjectEntities/subject.entity";
import { BaseEntity } from "@common/entities/base.entity";

@Entity({ name: "assignment_subjects" })
@Unique(["assignmentId", "subjectId"])
export class AssignmentSubject extends BaseEntity {
  @Column({ type: "uuid" })
  assignmentId: string;

  @Column({ type: "uuid" })
  subjectId: string;

  @ManyToOne(() => Assignment, { onDelete: "CASCADE" })
  @JoinColumn({ name: "assignment_id" })
  assignment: Assignment;

  @ManyToOne(() => Subject, { onDelete: "CASCADE" })
  @JoinColumn({ name: "subject_id" })
  subject: Subject;

  @ManyToOne(() => User)
  @JoinColumn({ name: "created_by" })
  createdByUser: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: "updated_by" })
  updatedByUser: User;
}
