const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: 'admin@josamfarm.com' },
    update: {},
    create: {
      name: 'Farmer Admin',
      email: 'admin@josamfarm.com',
      password: 'password123', // In a real app, we would hash this!
      role: 'FARMER',
    },
  });
  console.log('Created Admin User:', admin);
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());