import { Body, Controller, Get, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ClientsService } from './clients.service.js';
import type { UpdateClientDto } from './clients.service.js';

@Controller('clients')
@UseGuards(JwtAuthGuard)
export class ClientsController {
  constructor(private readonly clients: ClientsService) {}

  @Get('me')
  getMe(@Req() request: { user: { sub: number; rol: string; idCliente?: number } }) {
    return this.clients.getMe(request.user);
  }

  @Patch('me')
  updateMe(
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
    @Body() dto: UpdateClientDto,
  ) {
    return this.clients.updateMe(request.user, dto);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Req() request: { user: { sub: number; rol: string; idCliente?: number } },
  ) {
    return this.clients.findById(Number(id), request.user);
  }
}
