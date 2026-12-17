import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { LossesService } from './losses.service.js';
@Controller('mermas')
@UseGuards(JwtAuthGuard,RolesGuard)
export class LossesController{constructor(private readonly service:LossesService){}
@Get() findAll(){return this.service.findAll();}
@Post() @Roles('administrador') create(@Body() dto:any){return this.service.create(dto);}
}
