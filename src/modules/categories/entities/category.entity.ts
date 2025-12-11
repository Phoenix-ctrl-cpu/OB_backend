import { Column, Entity, OneToMany } from "typeorm";
import { Issue } from "@issueEntities/issue.entity";
import { BaseEntity } from "@common/entities/base.entity";

@Entity({ name: "categories" })
export class Category extends BaseEntity {
  @Column({ type: "varchar", length: 100, unique: true })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ name: "is_deleted", type: "boolean", default: false })
  isDeleted: boolean;

  @OneToMany(() => Issue, (issue) => issue.category)
  issues: Issue[];
}
