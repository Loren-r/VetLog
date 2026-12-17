import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash('Vetlog2026', 12);

  await prisma.user.upsert({
    where: { correo: 'admin@vetlog.cl' },
    update: { passwordHash },
    create: {
      nombreUsuario: 'Carolina',
      apellidoUsuario: 'Fuentes',
      correo: 'admin@vetlog.cl',
      passwordHash,
      rol: UserRole.administrador,
      telefono: '985004455',
      fechaIngreso: new Date('2023-11-01'),
    },
  });

  await prisma.user.upsert({
    where: { correo: 'recepcion@vetlog.cl' },
    update: { passwordHash },
    create: {
      nombreUsuario: 'Camila',
      apellidoUsuario: 'Torres',
      correo: 'recepcion@vetlog.cl',
      passwordHash,
      rol: UserRole.recepcionista,
      telefono: '984003344',
      fechaIngreso: new Date('2025-01-20'),
    },
  });

  await prisma.user.upsert({
    where: { correo: 'vet@vetlog.cl' },
    update: { passwordHash },
    create: {
      nombreUsuario: 'Carlos',
      apellidoUsuario: 'Munoz',
      correo: 'vet@vetlog.cl',
      passwordHash,
      rol: UserRole.veterinario,
      telefono: '982001122',
      fechaIngreso: new Date('2024-03-10'),
    },
  });

  console.log('Usuarios iniciales de VetLog creados');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
