import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { AttentionService } from './attention.service.js';
import type { AttentionDto } from './attention.service.js';

@Controller('atenciones')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttentionController {
  constructor(private readonly service: AttentionService) {}

  @Get()
  findAll(@Req() request: { user: { sub: number; rol: string; idCliente?: number } }) {
    return this.service.findAll(request.user);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
  ) {
    return this.service.findOne(Number(id), request.user);
  }

  @Post()
  @Roles('administrador', 'recepcionista', 'veterinario')
  create(
    @Body() dto: AttentionDto,
    @Req() request: { user: { sub: number; rol: string } },
  ) {
    return this.service.create(dto, request.user);
  }

  @Patch(':id/ficha')
  @Roles('administrador', 'veterinario')
  updateRecord(
    @Param('id') id: string,
    @Body() dto: AttentionDto,
    @Req() request: { user: { sub: number; rol: string } },
  ) {
    return this.service.updateRecord(Number(id), dto, request.user);
  }

  @Post(':id/inclose')
  @Roles('administrador', 'veterinario')
  inclose(
    @Param('id') id: string,
    @Req() request: { user: { sub: number; rol: string } },
  ) {
    return this.service.inclose(Number(id), request.user);
  }
}
