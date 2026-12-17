import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { ClinicalServicesService } from './services.service.js';
@Controller(['servicios', 'services'])
@UseGuards(JwtAuthGuard, RolesGuard)
export class ClinicalServicesController {
  constructor(private readonly service: ClinicalServicesService) {}
  @Get() findAll() { return this.service.findAll(); }
  @Post() @Roles('administrador') create(@Body() dto: any) { return this.service.save(dto); }
  @Patch(':id') @Roles('administrador') update(@Param('id') id: string, @Body() dto: any) { return this.service.save({ ...dto, id_servicio: Number(id) }); }
  @Patch(':id/estado') @Roles('administrador') toggle(@Param('id') id: string) { return this.service.toggle(Number(id)); }
}
