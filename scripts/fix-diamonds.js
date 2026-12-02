const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function fixDiamonds(email) {
  try {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: { gameState: true }
    });

    if (!user) {
      console.error(`User not found: ${email}`);
      return;
    }

    if (!user.gameState) {
      console.error(`No game state found for user: ${email}`);
      return;
    }

    console.log(`\nCurrent diamond status for ${email}:`);
    console.log(`- Current diamonds: ${user.gameState.diamonds}`);
    console.log(`- Total purchased: ${user.gameState.totalDiamondsPurchased}`);
    console.log(`- Total spent: ${user.gameState.totalDiamondsSpent}`);
    
    // Calculate what the diamonds should be
    const expectedDiamonds = user.gameState.totalDiamondsPurchased - user.gameState.totalDiamondsSpent;
    console.log(`\nExpected diamonds: ${expectedDiamonds}`);

    if (user.gameState.diamonds !== expectedDiamonds) {
      console.log(`\nFixing diamond balance...`);
      
      const updated = await prisma.gameState.update({
        where: { id: user.gameState.id },
        data: { diamonds: expectedDiamonds }
      });
      
      console.log(`✅ Diamond balance fixed!`);
      console.log(`New balance: ${updated.diamonds}`);
    } else {
      console.log(`✅ Diamond balance is already correct`);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Get email from command line
const email = process.argv[2];

if (!email) {
  console.log('Usage: node fix-diamonds.js <email>');
  process.exit(1);
}

fixDiamonds(email);