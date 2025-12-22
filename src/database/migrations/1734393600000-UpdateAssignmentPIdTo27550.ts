import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateAssignmentPIdTo275501734393600000 implements MigrationInterface {
  name = "UpdateAssignmentPIdTo275501734393600000";
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Get the current maximum p_id from the assignments table
    const maxResult = await queryRunner.query(
      `SELECT COALESCE(MAX(p_id), 0) as max_p_id FROM assignments`,
    );
    const currentMaxPId = Number.parseInt(maxResult[0]?.max_p_id || "0", 10);

    // Determine the target starting p_id
    // Use the desired value (27550) if it's higher than current max,
    // otherwise use current max + 1 to avoid conflicts
    const targetPId = Math.max(currentMaxPId + 1, 27550);

    // Set the sequence to start from the target p_id
    await queryRunner.query(
      `ALTER SEQUENCE assignments_p_id_seq RESTART WITH ${targetPId}`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Restore to the previous value of 28500
    await queryRunner.query(
      `ALTER SEQUENCE assignments_p_id_seq RESTART WITH 28500`,
    );
  }
}
