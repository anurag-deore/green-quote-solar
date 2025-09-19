import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Hash the admin password securely
  const adminPasswordHash = await bcrypt.hash('admin123', 12)

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      email: 'admin@test.com',
      fullName: 'Admin User',
      passwordHash: adminPasswordHash,
      isAdmin: true,
    },
  })

  console.log('✅ Created admin user:', {
    id: adminUser.id,
    email: adminUser.email,
    fullName: adminUser.fullName,
    isAdmin: adminUser.isAdmin,
  })

  // Optionally create a sample regular user
  const regularUserPasswordHash = await bcrypt.hash('user123', 12)
  
  const regularUser = await prisma.user.upsert({
    where: { email: 'user@test.com' },
    update: {},
    create: {
      email: 'user@test.com',
      fullName: 'Test User',
      passwordHash: regularUserPasswordHash,
      isAdmin: false,
    },
  })

  console.log('✅ Created regular user:', {
    id: regularUser.id,
    email: regularUser.email,
    fullName: regularUser.fullName,
    isAdmin: regularUser.isAdmin,
  })

  // Create a sample quote for the regular user
  const sampleQuote = await prisma.quote.create({
    data: {
      userId: regularUser.id,
      fullName: 'Test User',
      email: 'user@test.com',
      address: '123 Solar Street, Green City, CA 90210',
      monthlyConsumptionKwh: 850.5,
      systemSizeKw: 7.2,
      downPayment: 5000.0,
      systemPrice: 25000.0,
      principalUsed: 20000.0,
      riskBand: 'A',
      offers: {
        financing: [
          {
            provider: 'SolarFinance Co',
            rate: 4.5,
            term: 20,
            monthlyPayment: 126.32
          },
          {
            provider: 'Green Energy Loans',
            rate: 3.9,
            term: 25,
            monthlyPayment: 105.67
          }
        ],
        leasing: [
          {
            provider: 'SunLease Corp',
            monthlyPayment: 89.99,
            term: 20,
            buyoutOption: true
          }
        ]
      }
    }
  })

  console.log('✅ Created sample quote:', {
    id: sampleQuote.id,
    address: sampleQuote.address,
    systemSizeKw: sampleQuote.systemSizeKw,
    systemPrice: sampleQuote.systemPrice,
  })

  console.log('🎉 Database seeding completed successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Error during seeding:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
