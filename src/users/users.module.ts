import { Module, Logger } from '@nestjs/common';
import { PrismaModule } from 'nestjs-prisma';

import { UsersService } from './users.service';
import { UsersController } from './users.controller';

@Module({
  imports: [PrismaModule],
  exports: [UsersService],
  controllers: [UsersController],
  providers: [UsersService, Logger],
})
export class UsersModule {}
