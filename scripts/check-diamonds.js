const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDiamonds(email) {
  try {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: { gameState: true }
    });

    if (!user) {
      console.error(`User with email ${email} not found`);
      return;
    }

    if (!user.gameState) {
      console.error(`User ${email} has no game state`);
      return;
    }

    console.log(`\nDiamond information for ${email}:`);
    console.log('================================');
    console.log(`Current diamonds: ${user.gameState.diamonds}`);
    console.log(`Total diamonds purchased: ${user.gameState.totalDiamondsPurchased}`);
    console.log(`Diamonds used: ${user.gameState.diamondsUsed || 0}`);
    console.log('================================\n');

    // Also show any other relevant fields
    console.log('Additional game state info:');
    console.log(`Game state ID: ${user.gameState.id}`);
    console.log(`User ID: ${user.id}`);
    console.log(`Last updated: ${user.gameState.updatedAt}`);
    
  } catch (error) {
    console.error('Error checking diamonds:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Get email from command line arguments
const email = process.argv[2] || 'test@test.com';

checkDiamonds(email);