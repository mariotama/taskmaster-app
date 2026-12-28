import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../../shared/enums/user-role.enum';
import { User } from '../user/entities/user.entity';
import { AuthService } from './auth.service';

/**
 * Creates the admin when the API starts, if ADMIN_EMAIL and ADMIN_PASSWORD are set
 */
@Injectable()
export class AdminSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeeder.name);

  constructor(
    private configService: ConfigService,
    private authService: AuthService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const email = this.configService.get<string>('ADMIN_EMAIL')?.toLowerCase();
    const password = this.configService.get<string>('ADMIN_PASSWORD');

    if (!email || !password) {
      return;
    }

    const existing = await this.userRepository.findOne({ where: { email } });

    if (existing) {
      // Never promote it: someone else could have registered that email first
      if (existing.role !== UserRole.ADMIN) {
        this.logger.warn('ADMIN_EMAIL belongs to a user who is not an admin');
      }
      return;
    }

    const { user } = await this.authService.register({
      email,
      username: 'admin',
      password,
    });
    await this.userRepository.update(user.id, { role: UserRole.ADMIN });
    this.logger.log('Admin created');
  }
}
