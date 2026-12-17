import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}
  serialize(s: any) { return { ...s, id_insumo: s.idInsumo, nombre_insumo: s.nombreInsumo, unidad_medida: s.unidadMedida, valor_unitario: s.valorUnitario, stock_actual: s.stockActual, stock_critico: s.stockCritico }; }
  async findAll() { return (await this.prisma.supply.findMany({ orderBy: { idInsumo: 'asc' } })).map((s) => this.serialize(s)); }
  async create(dto: any) {
    const name=(dto.nombre_insumo??dto.nombreInsumo??'').trim(), unit=(dto.unidad_medida??dto.unidadMedida??'').trim();
    const value=Number(dto.valor_unitario??dto.valorUnitario), min=Number(dto.stock_critico??dto.stockCritico??0);
    if(!name||!unit) throw new ConflictException('Debe completar los campos obligatorios');
    if(!Number.isFinite(value)||value<=0||!Number.isFinite(min)||min<0) throw new ConflictException('Debe ingresar un número válido');
    const code=(dto.codigo??'').trim().toUpperCase()||`INS-${Date.now()}`;
    try { return this.serialize(await this.prisma.supply.create({data:{codigo:code,nombreInsumo:name,unidadMedida:unit,valorUnitario:value,stockActual:0,stockCritico:min}})); } catch(e:any){if(e?.code==='P2002')throw new ConflictException('El insumo ya está registrado');throw e;}
  }
  async update(id:number,dto:any){const s=await this.prisma.supply.findUnique({where:{idInsumo:id}});if(!s)throw new NotFoundException('Insumo no encontrado');
    const value=dto.valor_unitario!==undefined?Number(dto.valor_unitario):s.valorUnitario, min=dto.stock_critico!==undefined?Number(dto.stock_critico):s.stockCritico;
    if(!Number.isFinite(value)||value<=0||!Number.isFinite(min)||min<0)throw new ConflictException('Debe ingresar un número válido');
    return this.serialize(await this.prisma.supply.update({where:{idInsumo:id},data:{nombreInsumo:dto.nombre_insumo?.trim()||s.nombreInsumo,valorUnitario:value,stockCritico:min}}));
  }
  async toggle(id:number){const s=await this.prisma.supply.findUnique({where:{idInsumo:id}});if(!s)throw new NotFoundException('Insumo no encontrado');return this.serialize(await this.prisma.supply.update({where:{idInsumo:id},data:{estado:s.estado==='Activo'? 'Inactivo':'Activo'}}));}
}
