import { Column, Entity, ManyToOne, JoinColumn } from "typeorm";
import { Category } from "@categoryEntities/category.entity";
import { BaseEntity } from "@common/entities/base.entity";

@Entity({ name: "issues" })
export class Issue extends BaseEntity {
  @Column({ type: "varchar", length: 100 })
  title: string;

  @ManyToOne(() => Category, (category) => category.issues, { eager: true })
  @JoinColumn({ name: "category_id" })
  category: Category;

  @Column({ name: "category_id", type: "uuid" })
  categoryId: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ name: "is_deleted", type: "boolean", default: false })
  isDeleted: boolean;
}
