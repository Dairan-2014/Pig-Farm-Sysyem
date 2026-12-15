const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@josamfarm.com' },
    update: { password: hashedPassword }, // Update existing user's password to be hashed
    create: {
      name: 'Farmer Admin',
      email: 'admin@josamfarm.com',
      password: hashedPassword,
      role: 'FARMER',
    },
  });
  console.log('Created Admin User:', admin.email);
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());