import { MigrationInterface, QueryRunner } from 'typeorm';

export class UseTimeZones1798481400000 implements MigrationInterface {
  name = 'UseTimeZones1798481400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Written by hand: the generated version drops the column and its dates
    await queryRunner.query(
      `ALTER TABLE "task_completion" ALTER COLUMN "completedAt" TYPE TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "task_completion" ALTER COLUMN "completedAt" TYPE TIMESTAMP`,
    );
  }
}
