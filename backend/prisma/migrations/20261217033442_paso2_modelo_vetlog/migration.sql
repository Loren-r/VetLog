-- CreateEnum
CREATE TYPE "public"."UserRole" AS ENUM ('cliente', 'recepcionista', 'veterinario', 'administrador', 'tecnico_veterinario');

-- CreateEnum
CREATE TYPE "public"."AccountStatus" AS ENUM ('Activo', 'Inactivo', 'Bloqueada');

-- CreateEnum
CREATE TYPE "public"."OwnerStatus" AS ENUM ('Activo', 'Inactivo');

-- CreateEnum
CREATE TYPE "public"."PetStatus" AS ENUM ('Activo', 'Inactivo');

-- CreateEnum
CREATE TYPE "public"."AgendaStatus" AS ENUM ('abierta', 'aprobada', 'cerrada');

-- CreateEnum
CREATE TYPE "public"."AvailabilityStatus" AS ENUM ('disponible', 'reservado', 'bloqueado', 'Libre');

-- CreateEnum
CREATE TYPE "public"."ReservationChannel" AS ENUM ('web', 'presencial', 'telefonica', 'online', 'telefonico', 'telefonica_acento');

-- CreateEnum
CREATE TYPE "public"."ReservationStatus" AS ENUM ('pendiente', 'confirmada', 'cancelada', 'atendida', 'no_asiste', 'Llegada_confirmada');

-- CreateEnum
CREATE TYPE "public"."AttentionStatus" AS ENUM ('en_curso', 'cerrada');

-- CreateEnum
CREATE TYPE "public"."ActiveStatus" AS ENUM ('Activo', 'Inactivo');

-- CreateEnum
CREATE TYPE "public"."ChargeStatus" AS ENUM ('pendiente', 'pagado', 'anulado');

-- CreateEnum
CREATE TYPE "public"."SupplyRequestStatus" AS ENUM ('pendiente', 'aprobada', 'rechazada', 'recibida');

-- CreateEnum
CREATE TYPE "public"."AuditAction" AS ENUM ('Crear', 'Modificar', 'Anular');

-- CreateTable
CREATE TABLE "public"."usuario" (
    "id_usuario" SERIAL NOT NULL,
    "nombre_usuario" VARCHAR(100) NOT NULL,
    "apellido_usuario" VARCHAR(100),
    "correo" VARCHAR(100) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "rol" "public"."UserRole" NOT NULL,
    "estado" "public"."AccountStatus" NOT NULL DEFAULT 'Activo',
    "intentos_fallidos" INTEGER NOT NULL DEFAULT 0,
    "telefono" VARCHAR(20),
    "fecha_ingreso" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "public"."cliente" (
    "id_cliente" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "telefono1" VARCHAR(20) NOT NULL,
    "telefono2" VARCHAR(20),
    "correo2" VARCHAR(100),
    "direccion" VARCHAR(200),
    "tiene_cuenta_web" BOOLEAN NOT NULL DEFAULT false,
    "fecha_registro" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cliente_pkey" PRIMARY KEY ("id_cliente")
);

-- CreateTable
CREATE TABLE "public"."veterinario" (
    "id_veterinario" SERIAL NOT NULL,
    "id_usuario" INTEGER NOT NULL,

    CONSTRAINT "veterinario_pkey" PRIMARY KEY ("id_veterinario")
);

-- CreateTable
CREATE TABLE "public"."especialidad" (
    "id_especialidad" SERIAL NOT NULL,
    "nombre_especialidad" VARCHAR(80) NOT NULL,
    "descripcion" VARCHAR(120),

    CONSTRAINT "especialidad_pkey" PRIMARY KEY ("id_especialidad")
);

-- CreateTable
CREATE TABLE "public"."veterinario_especialidad" (
    "id_veterinario" INTEGER NOT NULL,
    "id_especialidad" INTEGER NOT NULL,
    "fecha_titulacion" DATE,

    CONSTRAINT "veterinario_especialidad_pkey" PRIMARY KEY ("id_veterinario","id_especialidad")
);

-- CreateTable
CREATE TABLE "public"."especie" (
    "id_especie" SERIAL NOT NULL,
    "nombre_especie" VARCHAR(10) NOT NULL,
    "raza" VARCHAR(100) NOT NULL,

    CONSTRAINT "especie_pkey" PRIMARY KEY ("id_especie")
);

-- CreateTable
CREATE TABLE "public"."mascota" (
    "id_mascota" SERIAL NOT NULL,
    "id_especie" INTEGER NOT NULL,
    "nombre_mascota" VARCHAR(80) NOT NULL,
    "sexo" VARCHAR(10),
    "fecha_nacimiento" DATE,
    "color" VARCHAR(50),
    "nro_chip" VARCHAR(50),
    "estado" "public"."PetStatus" NOT NULL DEFAULT 'Activo',
    "fecha_registro" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mascota_pkey" PRIMARY KEY ("id_mascota")
);

-- CreateTable
CREATE TABLE "public"."dueno" (
    "id_cliente" INTEGER NOT NULL,
    "id_mascota" INTEGER NOT NULL,
    "fecha_inicio" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_termino" DATE,
    "estado" "public"."OwnerStatus" NOT NULL DEFAULT 'Activo',

    CONSTRAINT "dueno_pkey" PRIMARY KEY ("id_cliente","id_mascota")
);

-- CreateTable
CREATE TABLE "public"."agenda" (
    "id_agenda" SERIAL NOT NULL,
    "id_veterinario" INTEGER NOT NULL,
    "mes" INTEGER NOT NULL,
    "anio" INTEGER NOT NULL,
    "fecha_apertura" DATE,
    "fecha_cierre" DATE,
    "estado" "public"."AgendaStatus" NOT NULL DEFAULT 'abierta',
    "observacion" VARCHAR(255),

    CONSTRAINT "agenda_pkey" PRIMARY KEY ("id_agenda")
);

-- CreateTable
CREATE TABLE "public"."disponibilidad" (
    "id_agenda" INTEGER NOT NULL,
    "id_veterinario" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "hora_inicio" TIME NOT NULL,
    "hora_termino" TIME NOT NULL,
    "estado" "public"."AvailabilityStatus" NOT NULL DEFAULT 'disponible',

    CONSTRAINT "disponibilidad_pkey" PRIMARY KEY ("id_agenda","id_veterinario","fecha","hora_inicio","hora_termino")
);

-- CreateTable
CREATE TABLE "public"."reserva" (
    "nro_reserva" INTEGER NOT NULL,
    "id_agenda" INTEGER NOT NULL,
    "id_veterinario" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "hora_inicio" TIME NOT NULL,
    "hora_termino" TIME NOT NULL,
    "id_cliente" INTEGER NOT NULL,
    "id_mascota" INTEGER NOT NULL,
    "fecha_reserva" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "canal" "public"."ReservationChannel" NOT NULL,
    "motivo" VARCHAR(255),
    "motivo_modificacion" VARCHAR(255),
    "estado" "public"."ReservationStatus" NOT NULL DEFAULT 'confirmada',
    "motivo_cancelacion" VARCHAR(255),

    CONSTRAINT "reserva_pkey" PRIMARY KEY ("nro_reserva","id_agenda")
);

-- CreateTable
CREATE TABLE "public"."servicio_clinico" (
    "id_servicio" SERIAL NOT NULL,
    "codigo" VARCHAR(30) NOT NULL,
    "nombre_servicio" VARCHAR(100) NOT NULL,
    "valor_unitario" INTEGER NOT NULL,
    "estado" "public"."ActiveStatus" NOT NULL DEFAULT 'Activo',

    CONSTRAINT "servicio_clinico_pkey" PRIMARY KEY ("id_servicio")
);

-- CreateTable
CREATE TABLE "public"."insumo" (
    "id_insumo" SERIAL NOT NULL,
    "codigo" VARCHAR(30) NOT NULL,
    "nombre_insumo" VARCHAR(100) NOT NULL,
    "unidad_medida" VARCHAR(20) NOT NULL,
    "valor_unitario" INTEGER NOT NULL,
    "stock_actual" INTEGER NOT NULL DEFAULT 0,
    "stock_critico" INTEGER NOT NULL DEFAULT 0,
    "estado" "public"."ActiveStatus" NOT NULL DEFAULT 'Activo',

    CONSTRAINT "insumo_pkey" PRIMARY KEY ("id_insumo")
);

-- CreateTable
CREATE TABLE "public"."atencion" (
    "id_atencion" SERIAL NOT NULL,
    "nro_reserva" INTEGER NOT NULL,
    "id_agenda" INTEGER NOT NULL,
    "id_mascota" INTEGER NOT NULL,
    "fecha" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "hora_llegada" TIME,
    "hora_atencion" TIME,
    "peso_actual" DECIMAL(5,2),
    "temperatura" DECIMAL(4,2),
    "observaciones" TEXT,
    "estado" "public"."AttentionStatus" NOT NULL DEFAULT 'en_curso',

    CONSTRAINT "atencion_pkey" PRIMARY KEY ("id_atencion")
);

-- CreateTable
CREATE TABLE "public"."detalle_atencion" (
    "id_atencion" INTEGER NOT NULL,
    "id_servicio" INTEGER NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "valor_unitario" INTEGER NOT NULL,
    "diagnostico" TEXT,
    "tratamiento" TEXT,

    CONSTRAINT "detalle_atencion_pkey" PRIMARY KEY ("id_atencion","id_servicio")
);

-- CreateTable
CREATE TABLE "public"."detalle_insumo" (
    "id_atencion" INTEGER NOT NULL,
    "id_servicio" INTEGER NOT NULL,
    "id_insumo" INTEGER NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "valor_unitario" INTEGER NOT NULL,

    CONSTRAINT "detalle_insumo_pkey" PRIMARY KEY ("id_atencion","id_servicio","id_insumo")
);

-- CreateTable
CREATE TABLE "public"."atencion_personal" (
    "id_atencion" INTEGER NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "funcion" VARCHAR(20),

    CONSTRAINT "atencion_personal_pkey" PRIMARY KEY ("id_atencion","id_usuario")
);

-- CreateTable
CREATE TABLE "public"."registro_cobro" (
    "id_cobro" SERIAL NOT NULL,
    "id_atencion" INTEGER NOT NULL,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "monto_total" INTEGER NOT NULL,
    "medio_pago" VARCHAR(40),
    "nro_comprobante_externo" VARCHAR(60),
    "motivo_anulacion" VARCHAR(255),
    "estado" "public"."ChargeStatus" NOT NULL DEFAULT 'pendiente',

    CONSTRAINT "registro_cobro_pkey" PRIMARY KEY ("id_cobro")
);

-- CreateTable
CREATE TABLE "public"."compra" (
    "id_compra" SERIAL NOT NULL,
    "fecha_compra" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "nro_documento" VARCHAR(30),
    "proveedor" VARCHAR(100),
    "monto_total" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "compra_pkey" PRIMARY KEY ("id_compra")
);

-- CreateTable
CREATE TABLE "public"."detalle_compra" (
    "id_compra" INTEGER NOT NULL,
    "id_insumo" INTEGER NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "valor_unitario" INTEGER NOT NULL,
    "fecha_vencimiento" DATE,

    CONSTRAINT "detalle_compra_pkey" PRIMARY KEY ("id_compra","id_insumo")
);

-- CreateTable
CREATE TABLE "public"."merma" (
    "id_merma" SERIAL NOT NULL,
    "id_insumo" INTEGER NOT NULL,
    "fecha" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cantidad" INTEGER NOT NULL,
    "motivo" VARCHAR(80) NOT NULL,
    "observacion" VARCHAR(200),

    CONSTRAINT "merma_pkey" PRIMARY KEY ("id_merma")
);

-- CreateTable
CREATE TABLE "public"."solicitud_insumo" (
    "id_solicitud" SERIAL NOT NULL,
    "id_veterinario" INTEGER NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "descripcion" TEXT,
    "estado" "public"."SupplyRequestStatus" NOT NULL DEFAULT 'pendiente',
    "motivo_rechazo" VARCHAR(255),

    CONSTRAINT "solicitud_insumo_pkey" PRIMARY KEY ("id_solicitud")
);

-- CreateTable
CREATE TABLE "public"."detalle_solicitud" (
    "id_solicitud" INTEGER NOT NULL,
    "id_insumo" INTEGER NOT NULL,
    "cantidad" INTEGER NOT NULL,

    CONSTRAINT "detalle_solicitud_pkey" PRIMARY KEY ("id_solicitud","id_insumo")
);

-- CreateTable
CREATE TABLE "public"."formulario" (
    "id_formulario" SERIAL NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "nombre_formulario" VARCHAR(100),
    "descripcion" VARCHAR(200),

    CONSTRAINT "formulario_pkey" PRIMARY KEY ("id_formulario")
);

-- CreateTable
CREATE TABLE "public"."perfil" (
    "id_perfil" SERIAL NOT NULL,
    "nombre_perfil" VARCHAR(50) NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "habilitado" BOOLEAN NOT NULL DEFAULT true,
    "agregar" BOOLEAN NOT NULL DEFAULT false,
    "modificar" BOOLEAN NOT NULL DEFAULT false,
    "eliminar" BOOLEAN NOT NULL DEFAULT false,
    "consultar" BOOLEAN NOT NULL DEFAULT true,
    "listar" BOOLEAN NOT NULL DEFAULT true,
    "imprimir" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "perfil_pkey" PRIMARY KEY ("id_perfil")
);

-- CreateTable
CREATE TABLE "public"."permiso" (
    "id_usuario" INTEGER NOT NULL,
    "id_formulario" INTEGER NOT NULL,
    "id_perfil" INTEGER NOT NULL,

    CONSTRAINT "permiso_pkey" PRIMARY KEY ("id_usuario","id_formulario")
);

-- CreateTable
CREATE TABLE "public"."registro_transaccion" (
    "id_log" SERIAL NOT NULL,
    "id_usuario" INTEGER,
    "usuario_correo" VARCHAR(100) NOT NULL,
    "modulo" VARCHAR(50) NOT NULL,
    "accion" "public"."AuditAction" NOT NULL,
    "elemento" VARCHAR(100) NOT NULL,
    "detalle" VARCHAR(500) NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "registro_transaccion_pkey" PRIMARY KEY ("id_log")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuario_correo_key" ON "public"."usuario"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "cliente_id_usuario_key" ON "public"."cliente"("id_usuario");

-- CreateIndex
CREATE UNIQUE INDEX "veterinario_id_usuario_key" ON "public"."veterinario"("id_usuario");

-- CreateIndex
CREATE UNIQUE INDEX "especialidad_nombre_especialidad_key" ON "public"."especialidad"("nombre_especialidad");

-- CreateIndex
CREATE UNIQUE INDEX "especie_nombre_especie_raza_key" ON "public"."especie"("nombre_especie", "raza");

-- CreateIndex
CREATE UNIQUE INDEX "mascota_nro_chip_key" ON "public"."mascota"("nro_chip");

-- CreateIndex
CREATE UNIQUE INDEX "agenda_id_veterinario_mes_anio_key" ON "public"."agenda"("id_veterinario", "mes", "anio");

-- CreateIndex
CREATE UNIQUE INDEX "servicio_clinico_codigo_key" ON "public"."servicio_clinico"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "insumo_codigo_key" ON "public"."insumo"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "atencion_nro_reserva_id_agenda_key" ON "public"."atencion"("nro_reserva", "id_agenda");

-- CreateIndex
CREATE UNIQUE INDEX "registro_cobro_id_atencion_key" ON "public"."registro_cobro"("id_atencion");

-- CreateIndex
CREATE UNIQUE INDEX "formulario_codigo_key" ON "public"."formulario"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "perfil_nombre_perfil_key" ON "public"."perfil"("nombre_perfil");

-- AddForeignKey
ALTER TABLE "public"."cliente" ADD CONSTRAINT "cliente_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."veterinario" ADD CONSTRAINT "veterinario_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."veterinario_especialidad" ADD CONSTRAINT "veterinario_especialidad_id_veterinario_fkey" FOREIGN KEY ("id_veterinario") REFERENCES "public"."veterinario"("id_veterinario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."veterinario_especialidad" ADD CONSTRAINT "veterinario_especialidad_id_especialidad_fkey" FOREIGN KEY ("id_especialidad") REFERENCES "public"."especialidad"("id_especialidad") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."mascota" ADD CONSTRAINT "mascota_id_especie_fkey" FOREIGN KEY ("id_especie") REFERENCES "public"."especie"("id_especie") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."dueno" ADD CONSTRAINT "dueno_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "public"."cliente"("id_cliente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."dueno" ADD CONSTRAINT "dueno_id_mascota_fkey" FOREIGN KEY ("id_mascota") REFERENCES "public"."mascota"("id_mascota") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agenda" ADD CONSTRAINT "agenda_id_veterinario_fkey" FOREIGN KEY ("id_veterinario") REFERENCES "public"."veterinario"("id_veterinario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."disponibilidad" ADD CONSTRAINT "disponibilidad_id_agenda_fkey" FOREIGN KEY ("id_agenda") REFERENCES "public"."agenda"("id_agenda") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."disponibilidad" ADD CONSTRAINT "disponibilidad_id_veterinario_fkey" FOREIGN KEY ("id_veterinario") REFERENCES "public"."veterinario"("id_veterinario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."reserva" ADD CONSTRAINT "reserva_id_agenda_id_veterinario_fecha_hora_inicio_hora_te_fkey" FOREIGN KEY ("id_agenda", "id_veterinario", "fecha", "hora_inicio", "hora_termino") REFERENCES "public"."disponibilidad"("id_agenda", "id_veterinario", "fecha", "hora_inicio", "hora_termino") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."reserva" ADD CONSTRAINT "reserva_id_cliente_id_mascota_fkey" FOREIGN KEY ("id_cliente", "id_mascota") REFERENCES "public"."dueno"("id_cliente", "id_mascota") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."reserva" ADD CONSTRAINT "reserva_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "public"."cliente"("id_cliente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."reserva" ADD CONSTRAINT "reserva_id_mascota_fkey" FOREIGN KEY ("id_mascota") REFERENCES "public"."mascota"("id_mascota") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."reserva" ADD CONSTRAINT "reserva_id_veterinario_fkey" FOREIGN KEY ("id_veterinario") REFERENCES "public"."veterinario"("id_veterinario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."atencion" ADD CONSTRAINT "atencion_nro_reserva_id_agenda_fkey" FOREIGN KEY ("nro_reserva", "id_agenda") REFERENCES "public"."reserva"("nro_reserva", "id_agenda") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."detalle_atencion" ADD CONSTRAINT "detalle_atencion_id_atencion_fkey" FOREIGN KEY ("id_atencion") REFERENCES "public"."atencion"("id_atencion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."detalle_atencion" ADD CONSTRAINT "detalle_atencion_id_servicio_fkey" FOREIGN KEY ("id_servicio") REFERENCES "public"."servicio_clinico"("id_servicio") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."detalle_insumo" ADD CONSTRAINT "detalle_insumo_id_atencion_id_servicio_fkey" FOREIGN KEY ("id_atencion", "id_servicio") REFERENCES "public"."detalle_atencion"("id_atencion", "id_servicio") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."detalle_insumo" ADD CONSTRAINT "detalle_insumo_id_insumo_fkey" FOREIGN KEY ("id_insumo") REFERENCES "public"."insumo"("id_insumo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."atencion_personal" ADD CONSTRAINT "atencion_personal_id_atencion_fkey" FOREIGN KEY ("id_atencion") REFERENCES "public"."atencion"("id_atencion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."atencion_personal" ADD CONSTRAINT "atencion_personal_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."registro_cobro" ADD CONSTRAINT "registro_cobro_id_atencion_fkey" FOREIGN KEY ("id_atencion") REFERENCES "public"."atencion"("id_atencion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."detalle_compra" ADD CONSTRAINT "detalle_compra_id_compra_fkey" FOREIGN KEY ("id_compra") REFERENCES "public"."compra"("id_compra") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."detalle_compra" ADD CONSTRAINT "detalle_compra_id_insumo_fkey" FOREIGN KEY ("id_insumo") REFERENCES "public"."insumo"("id_insumo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."merma" ADD CONSTRAINT "merma_id_insumo_fkey" FOREIGN KEY ("id_insumo") REFERENCES "public"."insumo"("id_insumo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."solicitud_insumo" ADD CONSTRAINT "solicitud_insumo_id_veterinario_fkey" FOREIGN KEY ("id_veterinario") REFERENCES "public"."veterinario"("id_veterinario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."solicitud_insumo" ADD CONSTRAINT "solicitud_insumo_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."detalle_solicitud" ADD CONSTRAINT "detalle_solicitud_id_solicitud_fkey" FOREIGN KEY ("id_solicitud") REFERENCES "public"."solicitud_insumo"("id_solicitud") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."detalle_solicitud" ADD CONSTRAINT "detalle_solicitud_id_insumo_fkey" FOREIGN KEY ("id_insumo") REFERENCES "public"."insumo"("id_insumo") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."permiso" ADD CONSTRAINT "permiso_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."permiso" ADD CONSTRAINT "permiso_id_formulario_fkey" FOREIGN KEY ("id_formulario") REFERENCES "public"."formulario"("id_formulario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."permiso" ADD CONSTRAINT "permiso_id_perfil_fkey" FOREIGN KEY ("id_perfil") REFERENCES "public"."perfil"("id_perfil") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."registro_transaccion" ADD CONSTRAINT "registro_transaccion_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id_usuario") ON DELETE SET NULL ON UPDATE CASCADE;
