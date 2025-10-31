import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "@userEntities/user.entity";

@Entity({ name: "emails" })
export class Email {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "text" })
  recipients: string;

  @Column({ type: "text" })
  subject: string;

  @Column({ type: "text" })
  body: string;

  @Column({ type: "text" })
  source: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: "uuid", nullable: true })
  createdBy: string;

  @Column({ type: "uuid", nullable: true })
  updatedBy: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "created_by" })
  creator: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "updated_by" })
  updater: User;
}
