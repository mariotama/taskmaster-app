import {
  Module,
  NestModule,
  MiddlewareConsumer,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { TaskModule } from './modules/task/task.module';
import { WalletModule } from './modules/wallet/wallet.module';
import { ShopModule } from './modules/shop/shop.module';
import { AchievementModule } from './modules/achievement/achievement.module';
import { CommonModule } from './common/common.module';
import { LoggingMiddleware } from './common/middleware/logging.middleware';
import * as Joi from 'joi';

const requiredWithoutUrl = Joi.string().when('DATABASE_URL', {
  is: Joi.exist(),
  otherwise: Joi.required(),
});

@Module({
  imports: [
    // Centralized configuration with validation
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),
        PORT: Joi.number().default(3000),
        // A hosted database gives one URL; otherwise each value is set apart
        DATABASE_URL: Joi.string().uri({ scheme: ['postgres', 'postgresql'] }),
        DB_HOST: requiredWithoutUrl,
        DB_PORT: Joi.number().default(5432),
        DB_USERNAME: requiredWithoutUrl,
        DB_PASSWORD: requiredWithoutUrl,
        DB_NAME: requiredWithoutUrl,

        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRATION: Joi.string().default('1d'),

        // Optional: creates an admin on start when both are set
        ADMIN_EMAIL: Joi.string().email(),
        ADMIN_PASSWORD: Joi.string().min(6),

        FRONTEND_URL: Joi.string().default('*'),

        // Optional: folder with the built web, to serve it from the API
        WEB_ROOT: Joi.string(),
      }),
    }),

    // TypeORM configuration
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get('DATABASE_URL'),
        host: configService.get('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        migrationsRun: true,
        synchronize: false,
        logging: configService.get('NODE_ENV') !== 'production',
      }),
    }),
    // App modules
    CommonModule,
    AuthModule,
    UserModule,
    TaskModule,
    WalletModule,
    ShopModule,
    AchievementModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply LoggingMiddleware to all routes
    consumer
      .apply(LoggingMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
