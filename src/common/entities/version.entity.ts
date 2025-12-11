import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from "typeorm";

export enum VersionEvent {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  DESTROY = "destroy",
}

export enum ItemType {
  ASSIGNMENT_SESSION = "assignment_session",
  TUTORING_SESSION = "TutoringSession",
  ASSIGNMENT = "assignment",
  // Add more item types as needed in the future
}

@Entity({ name: "versions" })
@Index(["itemType", "itemId"])
@Index(["itemId"])
@Index(["createdAt"])
@Index(["event"])
export class Version {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "varchar",
    length: 50,
    name: "item_type",
  })
  itemType: string;

  @Column({
    type: "uuid",
    name: "item_id",
  })
  itemId: string;

  @Column({
    type: "varchar",
    length: 20,
    default: VersionEvent.UPDATE,
  })
  event: string;

  @Column({
    type: "jsonb",
  })
  object: object;

  @CreateDateColumn({
    type: "timestamp",
    name: "created_at",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt: Date;

  @Column({
    type: "uuid",
    name: "created_by",
  })
  createdBy: string;
}
