import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { PersonalService } from './personal.service.js';

@Controller('personal')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PersonalController {
  constructor(private readonly service: PersonalService) {}
  @Get() @Roles('administrador') findAll() { return this.service.findAll(); }
  @Post() @Roles('administrador') create(@Body() dto: any) { return this.service.create(dto); }
  @Patch(':id') @Roles('administrador') update(@Param('id') id: string, @Body() dto: any) { return this.service.update(Number(id), dto); }
  @Patch(':id/estado') @Roles('administrador') toggle(@Param('id') id: string) { return this.service.toggle(Number(id)); }
}
