import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaService } from '../prisma.service.js';
import { RolesGuard } from '../common/roles.guard.js';
import { PetsController } from './pets.controller.js';
import { PetsService } from './pets.service.js';

@Module({
  imports: [AuthModule],
  controllers: [PetsController],
  providers: [PetsService, PrismaService, RolesGuard],
})
export class PetsModule {}
