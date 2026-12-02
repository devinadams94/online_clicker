import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Handle BigInt serialization
const serialize = (obj: any): any => {
  return JSON.parse(JSON.stringify(obj, (key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  ));
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email') || 'test@test.com';

    // Find user by email with specific fields to avoid BigInt issues
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        gameState: {
          select: {
            id: true,
            diamonds: true,
            totalDiamondsPurchased: true,
            diamondsUsed: true,
            updatedAt: true,
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: `User with email ${email} not found` }, { status: 404 });
    }

    if (!user.gameState) {
      return NextResponse.json({ error: `User ${email} has no game state` }, { status: 404 });
    }

    const diamondInfo = {
      email: user.email,
      userId: user.id,
      gameStateId: user.gameState.id,
      currentDiamonds: user.gameState.diamonds,
      totalDiamondsPurchased: user.gameState.totalDiamondsPurchased,
      diamondsUsed: user.gameState.diamondsUsed || 0,
      lastUpdated: user.gameState.updatedAt,
    };

    return NextResponse.json(serialize(diamondInfo));
  } catch (error) {
    console.error('Error checking diamonds:', error);
    return NextResponse.json({
      error: 'Failed to check diamonds',
      message: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}