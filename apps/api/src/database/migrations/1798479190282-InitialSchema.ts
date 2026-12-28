import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1798479190282 implements MigrationInterface {
  name = 'InitialSchema1798479190282';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "task_completion" ("id" SERIAL NOT NULL, "completedAt" TIMESTAMP NOT NULL DEFAULT now(), "xpEarned" integer NOT NULL DEFAULT '0', "coinsEarned" integer NOT NULL DEFAULT '0', "taskId" integer NOT NULL, "userId" integer NOT NULL, CONSTRAINT "PK_a856bec8e60ce3531ec05d1516b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."task_type_enum" AS ENUM('daily', 'mission')`,
    );
    await queryRunner.query(
      `CREATE TABLE "task" ("id" SERIAL NOT NULL, "title" character varying NOT NULL, "description" character varying, "type" "public"."task_type_enum" NOT NULL, "isCompleted" boolean NOT NULL DEFAULT false, "xpReward" integer NOT NULL, "coinReward" integer NOT NULL, "dueDate" date, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" integer, CONSTRAINT "PK_fb213f79ee45060ba925ecd576e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "achievement" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "description" character varying NOT NULL, "icon" character varying NOT NULL, "isUnlocked" boolean NOT NULL DEFAULT false, "unlockedAt" TIMESTAMP, "userId" integer, CONSTRAINT "PK_441339f40e8ce717525a381671e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."equipment_type_enum" AS ENUM('head', 'body', 'accessory')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."equipment_rarity_enum" AS ENUM('common', 'rare', 'epic')`,
    );
    await queryRunner.query(
      `CREATE TABLE "equipment" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "description" character varying NOT NULL, "icon" character varying NOT NULL, "type" "public"."equipment_type_enum" NOT NULL, "rarity" "public"."equipment_rarity_enum" NOT NULL, "price" integer NOT NULL, "stats" json NOT NULL, "requiredLevel" integer NOT NULL DEFAULT '1', CONSTRAINT "PK_0722e1b9d6eb19f5874c1678740" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "user_equipment" ("id" SERIAL NOT NULL, "isEquipped" boolean NOT NULL DEFAULT false, "acquiredAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" integer, "equipmentId" integer, CONSTRAINT "PK_51c6777b828ce78058fa5863704" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "user_settings" ("id" SERIAL NOT NULL, "theme" character varying NOT NULL DEFAULT 'light', "enableNotifications" boolean NOT NULL DEFAULT true, "timezone" character varying NOT NULL DEFAULT 'UTC', "userId" integer, CONSTRAINT "REL_986a2b6d3c05eb4091bb8066f7" UNIQUE ("userId"), CONSTRAINT "PK_00f004f5922a0744d174530d639" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "user" ("id" SERIAL NOT NULL, "email" character varying NOT NULL, "username" character varying NOT NULL, "password" character varying NOT NULL, "profileImageUrl" character varying, "level" integer NOT NULL DEFAULT '1', "currentXp" integer NOT NULL DEFAULT '0', "xpToNextLevel" integer NOT NULL DEFAULT '100', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"), CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."transaction_type_enum" AS ENUM('income', 'expense')`,
    );
    await queryRunner.query(
      `CREATE TABLE "transaction" ("id" SERIAL NOT NULL, "amount" integer NOT NULL, "description" character varying NOT NULL, "type" "public"."transaction_type_enum" NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "walletId" integer, CONSTRAINT "PK_89eadb93a89810556e1cbcd6ab9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "wallet" ("id" SERIAL NOT NULL, "coins" integer NOT NULL DEFAULT '0', "userId" integer, CONSTRAINT "REL_35472b1fe48b6330cd34970956" UNIQUE ("userId"), CONSTRAINT "PK_bec464dd8d54c39c54fd32e2334" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_completion" ADD CONSTRAINT "FK_9d19317fa142d926adf8256ef2b" FOREIGN KEY ("taskId") REFERENCES "task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_completion" ADD CONSTRAINT "FK_4f2115a26dfccea5e2b9e16b682" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "task" ADD CONSTRAINT "FK_f316d3fe53497d4d8a2957db8b9" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "achievement" ADD CONSTRAINT "FK_61ea514b7a1ee99bc55c310bac9" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_equipment" ADD CONSTRAINT "FK_e3e58c22704c3037ae1cf7c7b0f" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_equipment" ADD CONSTRAINT "FK_373d3acdf8eaec7b6f2ed667c54" FOREIGN KEY ("equipmentId") REFERENCES "equipment"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_settings" ADD CONSTRAINT "FK_986a2b6d3c05eb4091bb8066f78" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" ADD CONSTRAINT "FK_900eb6b5efaecf57343e4c0e79d" FOREIGN KEY ("walletId") REFERENCES "wallet"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "wallet" ADD CONSTRAINT "FK_35472b1fe48b6330cd349709564" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "wallet" DROP CONSTRAINT "FK_35472b1fe48b6330cd349709564"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" DROP CONSTRAINT "FK_900eb6b5efaecf57343e4c0e79d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_settings" DROP CONSTRAINT "FK_986a2b6d3c05eb4091bb8066f78"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_equipment" DROP CONSTRAINT "FK_373d3acdf8eaec7b6f2ed667c54"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_equipment" DROP CONSTRAINT "FK_e3e58c22704c3037ae1cf7c7b0f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "achievement" DROP CONSTRAINT "FK_61ea514b7a1ee99bc55c310bac9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "task" DROP CONSTRAINT "FK_f316d3fe53497d4d8a2957db8b9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_completion" DROP CONSTRAINT "FK_4f2115a26dfccea5e2b9e16b682"`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_completion" DROP CONSTRAINT "FK_9d19317fa142d926adf8256ef2b"`,
    );
    await queryRunner.query(`DROP TABLE "wallet"`);
    await queryRunner.query(`DROP TABLE "transaction"`);
    await queryRunner.query(`DROP TYPE "public"."transaction_type_enum"`);
    await queryRunner.query(`DROP TABLE "user"`);
    await queryRunner.query(`DROP TABLE "user_settings"`);
    await queryRunner.query(`DROP TABLE "user_equipment"`);
    await queryRunner.query(`DROP TABLE "equipment"`);
    await queryRunner.query(`DROP TYPE "public"."equipment_rarity_enum"`);
    await queryRunner.query(`DROP TYPE "public"."equipment_type_enum"`);
    await queryRunner.query(`DROP TABLE "achievement"`);
    await queryRunner.query(`DROP TABLE "task"`);
    await queryRunner.query(`DROP TYPE "public"."task_type_enum"`);
    await queryRunner.query(`DROP TABLE "task_completion"`);
  }
}
