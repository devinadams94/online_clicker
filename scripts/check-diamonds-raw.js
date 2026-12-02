const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDiamondsRaw(email) {
  try {
    // Use raw SQL to avoid BigInt conversion issues
    const result = await prisma.$queryRaw`
      SELECT 
        u.id as userId,
        u.email,
        g.id as gameStateId,
        g.diamonds,
        g.totalDiamondsPurchased,
        g.totalDiamondsSpent,
        g.updatedAt
      FROM User u
      LEFT JOIN GameState g ON g.userId = u.id
      WHERE u.email = ${email}
    `;

    if (!result || result.length === 0) {
      console.error(`User with email ${email} not found`);
      return;
    }

    const userData = result[0];
    
    console.log(`\nDiamond information for ${email}:`);
    console.log('================================');
    console.log(`Current diamonds: ${userData.diamonds}`);
    console.log(`Total diamonds purchased: ${userData.totalDiamondsPurchased}`);
    console.log(`Total diamonds spent: ${userData.totalDiamondsSpent || 0}`);
    console.log('================================\n');

    // Also show any other relevant fields
    console.log('Additional game state info:');
    console.log(`Game state ID: ${userData.gameStateId}`);
    console.log(`User ID: ${userData.userId}`);
    console.log(`Last updated: ${userData.updatedAt}`);
    
  } catch (error) {
    console.error('Error checking diamonds:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Get email from command line arguments
const email = process.argv[2] || 'test@test.com';

checkDiamondsRaw(email);