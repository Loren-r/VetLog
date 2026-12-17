import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { SpecialtiesService } from './specialties.service.js';
@Controller('especialidades')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SpecialtiesController {
  constructor(private readonly service: SpecialtiesService) {}
  @Get() findAll() { return this.service.findAll(); }
  @Post() @Roles('administrador') create(@Body() dto: any) { return this.service.create(dto); }
  @Patch(':id') @Roles('administrador') update(@Param('id') id: string, @Body() dto: any) { return this.service.update(Number(id), dto); }
  @Patch(':id/veterinarios') @Roles('administrador') assign(@Param('id') id: string, @Body() dto: any) { return this.service.assign(Number(id), dto); }
}
