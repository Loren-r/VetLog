import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaService } from '../prisma.service.js';
import { SpecialtiesController } from './specialties.controller.js';
import { SpecialtiesService } from './specialties.service.js';
@Module({ imports: [AuthModule], controllers: [SpecialtiesController], providers: [SpecialtiesService, PrismaService] })
export class SpecialtiesModule {}
