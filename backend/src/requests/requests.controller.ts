import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { RolesGuard } from '../common/roles.guard.js';
import { RequestsService } from './requests.service.js';
@Controller('solicitudes')
@UseGuards(JwtAuthGuard,RolesGuard)
export class RequestsController{constructor(private readonly service:RequestsService){}
@Get() findAll(@Req() r:any){return this.service.findAll(r.user);}
@Post() @Roles('veterinario','administrador') create(@Req() r:any,@Body() dto:any){return this.service.create(dto,r.user);}
@Patch(':id') @Roles('administrador') update(@Param('id') id:string,@Req() r:any,@Body() dto:any){return this.service.update(Number(id),dto,r.user);}
}
