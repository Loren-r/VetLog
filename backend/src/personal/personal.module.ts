import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaService } from '../prisma.service.js';
import { PersonalController } from './personal.controller.js';
import { PersonalService } from './personal.service.js';
import { RolesController } from './roles.controller.js';
@Module({ imports: [AuthModule], controllers: [PersonalController, RolesController], providers: [PersonalService, PrismaService] })
export class PersonalModule {}
