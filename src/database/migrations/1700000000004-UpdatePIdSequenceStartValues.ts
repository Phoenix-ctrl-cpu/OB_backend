import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatePIdSequenceStartValues1700000000004
  implements MigrationInterface
{
  name = "UpdatePIdSequenceStartValues1700000000004";

  private async executeQueries(
    queryRunner: QueryRunner,
    queries: string[],
  ): Promise<void> {
    for (const query of queries) {
      await queryRunner.query(query);
    }
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    const queries = [
      // Update assignments_p_id_seq to start from 28500
      `ALTER SEQUENCE assignments_p_id_seq RESTART WITH 28500`,

      // Update assignment_sessions_p_id_seq to start from 180000
      `ALTER SEQUENCE assignment_sessions_p_id_seq RESTART WITH 180000`,
    ];

    await this.executeQueries(queryRunner, queries);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const queries = [
      // Restore assignments_p_id_seq to original value 27500
      `ALTER SEQUENCE assignments_p_id_seq RESTART WITH 27500`,

      // Restore assignment_sessions_p_id_seq to original value 27500
      `ALTER SEQUENCE assignment_sessions_p_id_seq RESTART WITH 27500`,
    ];

    await this.executeQueries(queryRunner, queries);
  }
}
