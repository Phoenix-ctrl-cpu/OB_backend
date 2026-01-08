import { Column, Entity, OneToMany } from "typeorm";
import { StudentParent } from "./student-parent.entity";
import { IsNotEmpty, IsString } from "class-validator";
import { BasePersonEntity } from "./base-person.entity";

@Entity({ name: "parents" })
export class Parent extends BasePersonEntity {
  @Column({ name: "work_phone", type: "varchar", length: 20, nullable: true })
  @IsNotEmpty()
  @IsString()
  workPhone: string;

  @Column({
    name: "billing_email",
    type: "varchar",
    length: 255,
    nullable: true,
  })
  billingEmail: string;

  @Column({
    name: "source_id",
    type: "integer",
    nullable: true,
  })
  sourceId?: number | null;

  @OneToMany(() => StudentParent, (studentParent) => studentParent.parent)
  studentParents: StudentParent[];
}
