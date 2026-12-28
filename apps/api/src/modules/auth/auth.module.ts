import { forwardRef, Module } from '@nestjs/common';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AdminSeeder } from './admin.seeder';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UserModule } from '../user/user.module';
import { AchievementModule } from '../achievement/achievement.module';

@Module({
  imports: [
    // Import UserModule to use UserService
    UserModule,
    forwardRef(() => AchievementModule),

    // PassportModule config
    PassportModule.register({ defaultStrategy: 'jwt' }),

    // Config JwtModule with data from ConfigService
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<JwtSignOptions['expiresIn']>(
            'JWT_EXPIRATION',
            '1d',
          ),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, AdminSeeder],
  exports: [AuthService, JwtStrategy, PassportModule],
})
export class AuthModule {}
