import { MigrationInterface, QueryRunner } from 'typeorm';

export class IndexForeignKeys1798494655648 implements MigrationInterface {
  name = 'IndexForeignKeys1798494655648';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX "IDX_9d19317fa142d926adf8256ef2" ON "task_completion" ("taskId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4f2115a26dfccea5e2b9e16b68" ON "task_completion" ("userId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f316d3fe53497d4d8a2957db8b" ON "task" ("userId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_61ea514b7a1ee99bc55c310bac" ON "achievement" ("userId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_900eb6b5efaecf57343e4c0e79" ON "transaction" ("walletId") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_900eb6b5efaecf57343e4c0e79"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_61ea514b7a1ee99bc55c310bac"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f316d3fe53497d4d8a2957db8b"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4f2115a26dfccea5e2b9e16b68"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9d19317fa142d926adf8256ef2"`,
    );
  }
}
