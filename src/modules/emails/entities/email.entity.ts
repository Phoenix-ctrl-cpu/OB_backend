import { Column, Entity, ManyToOne, JoinColumn } from "typeorm";
import { User } from "@userEntities/user.entity";
import { BaseEntity } from "@common/entities/base.entity";

@Entity({ name: "emails" })
export class Email extends BaseEntity {
  @Column({ type: "text" })
  recipients: string;

  @Column({ type: "text" })
  subject: string;

  @Column({ type: "text" })
  body: string;

  @Column({ type: "text" })
  source: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "created_by" })
  creator: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "updated_by" })
  updater: User;
}
