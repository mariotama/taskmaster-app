import 'dotenv/config';
import { join } from 'node:path';
import { DataSource } from 'typeorm';

/**
 * Connection used by the TypeORM CLI to generate and run migrations.
 * The application has its own connection in app.module.ts.
 */
export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [join(__dirname, '../**/*.entity{.ts,.js}')],
  migrations: [join(__dirname, 'migrations/*{.ts,.js}')],
});
