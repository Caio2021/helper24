import { PrismaClient, UserRole, TaskType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@helper24.com' },
    update: {},
    create: {
      email: 'admin@helper24.com',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'Helper24',
      role: UserRole.ADMIN,
      phone: '+5511999999999',
    },
  });
  console.log('Admin user created:', admin.email);

  // Create property manager
  const pmPassword = await bcrypt.hash('manager123', 12);
  const manager = await prisma.user.upsert({
    where: { email: 'gerente@helper24.com' },
    update: {},
    create: {
      email: 'gerente@helper24.com',
      passwordHash: pmPassword,
      firstName: 'Maria',
      lastName: 'Santos',
      role: UserRole.PROPERTY_MANAGER,
      phone: '+5511988888888',
    },
  });
  console.log('Property manager created:', manager.email);

  // Create service provider
  const spPassword = await bcrypt.hash('provider123', 12);
  const provider = await prisma.user.upsert({
    where: { email: 'prestador@helper24.com' },
    update: {},
    create: {
      email: 'prestador@helper24.com',
      passwordHash: spPassword,
      firstName: 'Carlos',
      lastName: 'Oliveira',
      role: UserRole.SERVICE_PROVIDER,
      phone: '+5511977777777',
    },
  });
  console.log('Service provider created:', provider.email);

  // Create sample property
  const property = await prisma.property.upsert({
    where: { airbnbListingId: 'sample-listing-001' },
    update: {},
    create: {
      name: 'Apartamento Copacabana Vista Mar',
      description: 'Lindo apartamento com vista para o mar na praia de Copacabana',
      address: 'Av. Atlantica, 1000',
      city: 'Rio de Janeiro',
      state: 'RJ',
      zipCode: '22010-000',
      bedroomCount: 2,
      bathroomCount: 1,
      maxGuests: 4,
      propertyType: 'apartment',
      airbnbListingId: 'sample-listing-001',
      managerId: manager.id,
    },
  });
  console.log('Property created:', property.name);

  // Create sample amenities
  const amenities = ['Wi-Fi', 'Ar Condicionado', 'Cozinha', 'Maquina de Lavar', 'TV', 'Piscina'];
  for (const name of amenities) {
    await prisma.propertyAmenity.create({
      data: { propertyId: property.id, name, category: 'general' },
    });
  }
  console.log('Amenities created');

  // Create default cleaning checklist template
  const cleaningTemplate = await prisma.checklistTemplate.create({
    data: {
      name: 'Limpeza Padrao - Checkout',
      description: 'Checklist padrao para limpeza apos checkout',
      taskType: TaskType.CLEANING,
      isDefault: true,
      items: {
        create: [
          { title: 'Trocar roupas de cama', sortOrder: 1, requiresPhoto: true, category: 'bedroom' },
          { title: 'Trocar toalhas', sortOrder: 2, requiresPhoto: true, category: 'bathroom' },
          { title: 'Limpar banheiro', sortOrder: 3, requiresPhoto: true, category: 'bathroom' },
          { title: 'Limpar cozinha', sortOrder: 4, requiresPhoto: true, category: 'kitchen' },
          { title: 'Aspirar/varrer todos os comodos', sortOrder: 5, requiresPhoto: false, category: 'general' },
          { title: 'Passar pano no chao', sortOrder: 6, requiresPhoto: false, category: 'general' },
          { title: 'Verificar estoque de amenities', sortOrder: 7, requiresPhoto: true, category: 'general' },
          { title: 'Retirar lixo', sortOrder: 8, requiresPhoto: false, category: 'general' },
          { title: 'Verificar funcionamento de eletronicos', sortOrder: 9, requiresPhoto: false, category: 'general' },
          { title: 'Foto final do imovel', sortOrder: 10, requiresPhoto: true, category: 'general' },
        ],
      },
    },
  });
  console.log('Cleaning checklist template created:', cleaningTemplate.name);

  // Create sample reservation
  const checkIn = new Date();
  checkIn.setDate(checkIn.getDate() + 3);
  const checkOut = new Date();
  checkOut.setDate(checkOut.getDate() + 7);

  const reservation = await prisma.reservation.create({
    data: {
      propertyId: property.id,
      guestName: 'Joao da Silva',
      guestEmail: 'joao@email.com',
      guestCount: 2,
      checkIn,
      checkOut,
      source: 'manual',
      totalAmount: 1500.0,
    },
  });
  console.log('Sample reservation created');

  // Create sample task
  await prisma.task.create({
    data: {
      title: 'Limpeza Checkout - Copacabana',
      description: 'Limpeza completa apos checkout do hospede',
      type: TaskType.CLEANING,
      priority: 'HIGH',
      propertyId: property.id,
      reservationId: reservation.id,
      createdById: manager.id,
      scheduledDate: checkOut,
      scheduledTime: '11:00',
      estimatedMinutes: 120,
    },
  });
  console.log('Sample task created');

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
