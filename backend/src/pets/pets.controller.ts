import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { PetsService } from './pets.service.js';
import type { PetDto } from './pets.service.js';

@Controller('pets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PetsController {
  constructor(private readonly pets: PetsService) {}

  @Get()
  findAll(@Req() request: { user: { sub: number; rol: string; idCliente?: number } }) {
    return this.pets.findAll(request.user);
  }

  @Post()
  @Roles('cliente', 'administrador', 'recepcionista')
  create(
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
    @Body() dto: PetDto,
  ) {
    return this.pets.create(dto, request.user);
  }

  @Patch(':id')
  @Roles('cliente', 'administrador', 'recepcionista')
  update(
    @Param('id') id: string,
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
    @Body() dto: PetDto,
  ) {
    return this.pets.update(Number(id), dto, request.user);
  }

  @Post(':id/transfer')
  @Roles('administrador', 'recepcionista')
  transfer(
    @Param('id') id: string,
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
    @Body() dto: { idClienteDestino: number },
  ) {
    return this.pets.transfer(Number(id), Number(dto.idClienteDestino), request.user);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
  ) {
    return this.pets.findOne(Number(id), request.user);
  }
}
