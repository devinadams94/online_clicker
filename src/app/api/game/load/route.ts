import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get user's game state
    const gameState = await prisma.gameState.findUnique({
      where: { userId: session.user.id },
    });

    if (!gameState) {
      return NextResponse.json(
        { message: "Game state not found" },
        { status: 404 }
      );
    }
    
    
    // Parse trust-related arrays with error handling and explicit type conversion
    let parsedPurchasedTrustLevels: number[] = [];
    let parsedUnlockedTrustAbilities: string[] = [];
    
    try {
      // Parse purchasedTrustLevels and ensure consistent number format
      if (gameState.purchasedTrustLevels) {
        const parsed = JSON.parse(gameState.purchasedTrustLevels);
        if (Array.isArray(parsed)) {
          // Convert all values to numbers to ensure consistent type
          parsedPurchasedTrustLevels = parsed.map(level => Number(level))
            .filter(level => !isNaN(level)); // Filter out any NaN values
        }
      }
    } catch (err) {
    }
    
    try {
      // Parse unlockedTrustAbilities
      parsedUnlockedTrustAbilities = gameState.unlockedTrustAbilities ? JSON.parse(gameState.unlockedTrustAbilities) : [];
    } catch (err) {
    }
    
    // Parse Ops and Creativity upgrades
    let parsedOpsUpgrades: string[] = [];
    let parsedCreativityUpgrades: string[] = [];
    let parsedUpgradeCosts: { [key: string]: number } = {
      // Default costs for upgrades if not found in database
      'parallelProcessing': 15,
      'quantumAlgorithms': 30,
      'neuralOptimization': 50,
      'memoryCompression': 20,
      'cacheOptimization': 35,
      'distributedStorage': 60,
      'marketPrediction': 25,
      'trendAnalysis': 40,
      'highFrequencyTrading': 75
    };
    
    try {
      if (gameState.unlockedOpsUpgrades) {
        const parsed = JSON.parse(gameState.unlockedOpsUpgrades);
        parsedOpsUpgrades = Array.isArray(parsed) ? parsed : [];
      }
    } catch (err) {
    }
    
    try {
      
      if (gameState.unlockedCreativityUpgrades) {
        try {
          const parsed = JSON.parse(gameState.unlockedCreativityUpgrades);
          
          if (Array.isArray(parsed)) {
            // Successfully parsed as array
            parsedCreativityUpgrades = [...parsed]; // Create a fresh copy
            
            // Deduplicate to ensure each upgrade only appears once
            parsedCreativityUpgrades = [...new Set(parsedCreativityUpgrades)];
            
          } else {
            parsedCreativityUpgrades = [];
          }
        } catch (parseErr) {
          parsedCreativityUpgrades = [];
        }
      } else {
        parsedCreativityUpgrades = [];
      }
      
    } catch (err) {
      parsedCreativityUpgrades = [];
    }
    
    // Parse memory upgrades with validation
    let parsedMemoryUpgrades: string[] = [];
    try {
      
      if (gameState.unlockedMemoryUpgrades) {
        try {
          const parsed = JSON.parse(gameState.unlockedMemoryUpgrades);
          
          // Validate the parsed result
          if (Array.isArray(parsed)) {
            // Filter out any non-string values and ensure uniqueness
            parsedMemoryUpgrades = [...new Set(parsed.filter(item => typeof item === 'string'))];
          } else {
            parsedMemoryUpgrades = [];
          }
        } catch (parseErr) {
          parsedMemoryUpgrades = [];
        }
      } else {
        parsedMemoryUpgrades = [];
      }
      
    } catch (err) {
      parsedMemoryUpgrades = [];
    }
    
    // Parse upgrade costs with enhanced validation and error handling
    try {
      
      if (gameState.upgradeCosts) {
        try {
          const parsed = JSON.parse(gameState.upgradeCosts);
          
          // Validate the parsed result is a proper object
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            
            // Create a validated copy with number conversion
            const validatedCosts = { ...parsedUpgradeCosts }; // Start with defaults
            
            // Copy values from parsed data, ensuring they are numbers
            Object.entries(parsed).forEach(([key, value]) => {
              const numValue = Number(value);
              if (!isNaN(numValue)) {
                validatedCosts[key] = numValue;
              }
            });
            
            // Assign validated costs back to parsedUpgradeCosts
            parsedUpgradeCosts = validatedCosts;
            
          } else {
          }
        } catch (parseErr) {
        }
      } else {
      }
      
      
    } catch (err) {
    }
    
    // Parse space stats
    let parsedSpaceStats = {
      speed: 1,
      exploration: 1,
      selfReplication: 1,
      wireProduction: 1,
      miningProduction: 1,
      factoryProduction: 1
    };
    
    try {
      if (gameState.spaceStats) {
        const parsed = JSON.parse(gameState.spaceStats);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          parsedSpaceStats = { ...parsedSpaceStats, ...parsed };
        }
      }
    } catch (err) {
    }
    
    // Parse space upgrades
    let parsedSpaceUpgrades: string[] = [];
    
    try {
      
      if (gameState.unlockedSpaceUpgrades) {
        try {
          const parsed = JSON.parse(gameState.unlockedSpaceUpgrades);
          
          if (Array.isArray(parsed)) {
            // Successfully parsed as array
            parsedSpaceUpgrades = [...parsed]; // Create a fresh copy
          } else {
            parsedSpaceUpgrades = [];
          }
        } catch (parseErr) {
          parsedSpaceUpgrades = [];
        }
      } else {
        parsedSpaceUpgrades = [];
      }
      
    } catch (err) {
      parsedSpaceUpgrades = [];
    }
    
    // Parse premium upgrades
    let parsedPremiumUpgrades: string[] = [];
    try {
      if (gameState.premiumUpgrades) {
        const parsed = JSON.parse(gameState.premiumUpgrades);
        if (Array.isArray(parsed)) {
          // Don't use Set - we want to keep duplicates for repurchasable upgrades
          parsedPremiumUpgrades = parsed;
        }
      }
    } catch (err) {
      parsedPremiumUpgrades = [];
    }
    
    // Ensure critical values are never null or undefined
    const safeGameState = {
      ...gameState,
      botIntelligence: gameState.botIntelligence || 1, // Ensure botIntelligence is at least 1
      botIntelligenceCost: gameState.botIntelligenceCost || 1500,
      // Ensure yomi is included and properly set
      yomi: gameState.yomi || 0,
      // Ensure all array fields are properly parsed
      purchasedTrustLevels: parsedPurchasedTrustLevels,
      unlockedTrustAbilities: parsedUnlockedTrustAbilities,
      unlockedOpsUpgrades: parsedOpsUpgrades,
      unlockedCreativityUpgrades: parsedCreativityUpgrades,
      unlockedMemoryUpgrades: parsedMemoryUpgrades,
      // Add the parsed upgrade costs
      upgradeCosts: parsedUpgradeCosts,
      // Add space age fields with defaults
      spaceAgeUnlocked: (() => {
        const value = gameState.spaceAgeUnlocked || false;
        if (value === true) {
          console.log('[LOAD API] Loading spaceAgeUnlocked as TRUE');
        }
        return value;
      })(),
      probes: gameState.probes || 0,
      universeExplored: gameState.universeExplored || 0,
      wireHarvesters: gameState.wireHarvesters || 0,
      oreHarvesters: gameState.oreHarvesters || 0,
      factories: gameState.factories || 0,
      spaceWirePerSecond: gameState.spaceWirePerSecond || 0,
      spaceOrePerSecond: gameState.spaceOrePerSecond || 0,
      spacePaperclipsPerSecond: gameState.spacePaperclipsPerSecond || 0,
      spaceStats: parsedSpaceStats,
      // Space combat fields
      honor: gameState.honor || 0,
      battlesWon: gameState.battlesWon || 0,
      autoBattleEnabled: gameState.autoBattleEnabled || false,
      autoBattleUnlocked: gameState.autoBattleUnlocked || false,
      battleDifficulty: gameState.battleDifficulty || 1,
      // Space resources
      aerogradePaperclips: gameState.aerogradePaperclips || 0,
      
      // Probe defection system
      enemyShips: gameState.enemyShips || 0,
      defectionRate: gameState.defectionRate || 0.001,
      lastDefectionTime: gameState.lastDefectionTime || new Date(),
      totalProbesLost: gameState.totalProbesLost || 0,
      defectionEvents: (() => {
        try {
          if (typeof gameState.defectionEvents === 'string') {
            return JSON.parse(gameState.defectionEvents);
          }
          return gameState.defectionEvents || [];
        } catch (err) {
          return [];
        }
      })(),
      
      // Space upgrades
      unlockedSpaceUpgrades: parsedSpaceUpgrades,
      
      // Diamond system
      diamonds: gameState.diamonds || 0,
      totalDiamondsSpent: gameState.totalDiamondsSpent || 0,
      totalDiamondsPurchased: gameState.totalDiamondsPurchased || 0,
      premiumUpgrades: parsedPremiumUpgrades,
      
      // Player Stats (CPU and Memory)
      cpuLevel: gameState.cpuLevel && gameState.cpuLevel > 0 ? gameState.cpuLevel : 1,
      cpuCost: gameState.cpuCost && gameState.cpuCost > 0 ? gameState.cpuCost : 25,
      memory: gameState.memory && gameState.memory > 0 ? gameState.memory : 1,
      memoryMax: gameState.memoryMax && gameState.memoryMax > 0 ? gameState.memoryMax : 1,
      memoryCost: gameState.memoryCost && gameState.memoryCost > 0 ? gameState.memoryCost : 10,
      memoryRegenRate: gameState.memoryRegenRate && gameState.memoryRegenRate > 0 ? gameState.memoryRegenRate : 1,
      
      // Operations (OPs) - CRITICAL: Calculate opsMax based on memory and CPU
      ops: gameState.ops || 50, // Default to 50 if not set
      opsMax: (() => {
        // Calculate opsMax: (memoryMax * 50) + (cpuLevel * 50)
        const memoryMax = gameState.memoryMax && gameState.memoryMax > 0 ? gameState.memoryMax : 1;
        const cpuLevel = gameState.cpuLevel && gameState.cpuLevel > 0 ? gameState.cpuLevel : 1;
        const calculatedOpsMax = (memoryMax * 50) + (cpuLevel * 50);
        
        // Log the calculation for debugging
        console.log('[LOAD API] Calculating opsMax:', {
          memoryMax,
          cpuLevel,
          calculatedOpsMax,
          formula: `(${memoryMax} * 50) + (${cpuLevel} * 50) = ${calculatedOpsMax}`
        });
        
        return calculatedOpsMax;
      })(),
      
      // Space Market fields
      spaceMarketDemand: gameState.spaceMarketDemand || 100,
      spaceMarketMaxDemand: gameState.spaceMarketMaxDemand || 500,
      spaceMarketMinDemand: gameState.spaceMarketMinDemand || 10,
      spacePaperclipPrice: gameState.spacePaperclipPrice || 0.50,
      spaceAerogradePrice: gameState.spaceAerogradePrice || 50.00,
      spaceOrePrice: gameState.spaceOrePrice || 5.00,
      spaceWirePrice: gameState.spaceWirePrice || 10.00,
      spacePaperclipsSold: gameState.spacePaperclipsSold || 0,
      spaceAerogradeSold: gameState.spaceAerogradeSold || 0,
      spaceOreSold: gameState.spaceOreSold || 0,
      spaceWireSold: gameState.spaceWireSold || 0,
      spaceTotalSales: gameState.spaceTotalSales || 0,
      spaceMarketTrend: gameState.spaceMarketTrend || 0,
      spaceMarketVolatility: gameState.spaceMarketVolatility || 0.20,
      energyConsumedPerSecond: gameState.energyConsumedPerSecond || 0,
      spaceAutoSellEnabled: gameState.spaceAutoSellEnabled || false,
      spaceAutoSellUnlocked: gameState.spaceAutoSellUnlocked || false,
      spaceSmartPricingEnabled: gameState.spaceSmartPricingEnabled || false,
      spaceSmartPricingUnlocked: gameState.spaceSmartPricingUnlocked || false,
      
      // Play time tracking fields
      activePlayTime: gameState.activePlayTime || 0,
      lastDiamondRewardTime: gameState.lastDiamondRewardTime || 0,
      
      // Highest run tracking
      highestRun: gameState.highestRun || 0,
      
      // Wire spool fields
      wirePerSpool: gameState.wirePerSpool || 1000,
      spoolSizeLevel: gameState.spoolSizeLevel || 1,
      spoolSizeUpgradeCost: gameState.spoolSizeUpgradeCost || 125,
      
      // Energy system fields
      solarArrays: gameState.solarArrays || 0,
      batteries: gameState.batteries || 0,
      energy: gameState.energy || 0,
      maxEnergy: gameState.maxEnergy || 0,
      energyPerSecond: gameState.energyPerSecond || 0,
      
      // Space upgrade tracking arrays
      unlockedMoneySpaceUpgrades: (() => {
        try {
          if (typeof gameState.unlockedMoneySpaceUpgrades === 'string') {
            return JSON.parse(gameState.unlockedMoneySpaceUpgrades);
          }
          return gameState.unlockedMoneySpaceUpgrades || [];
        } catch (err) {
          return [];
        }
      })(),
      unlockedOpsSpaceUpgrades: (() => {
        try {
          if (typeof gameState.unlockedOpsSpaceUpgrades === 'string') {
            return JSON.parse(gameState.unlockedOpsSpaceUpgrades);
          }
          return gameState.unlockedOpsSpaceUpgrades || [];
        } catch (err) {
          return [];
        }
      })(),
      unlockedCreativitySpaceUpgrades: (() => {
        try {
          if (typeof gameState.unlockedCreativitySpaceUpgrades === 'string') {
            return JSON.parse(gameState.unlockedCreativitySpaceUpgrades);
          }
          return gameState.unlockedCreativitySpaceUpgrades || [];
        } catch (err) {
          return [];
        }
      })(),
      unlockedYomiSpaceUpgrades: (() => {
        try {
          if (typeof gameState.unlockedYomiSpaceUpgrades === 'string') {
            return JSON.parse(gameState.unlockedYomiSpaceUpgrades);
          }
          return gameState.unlockedYomiSpaceUpgrades || [];
        } catch (err) {
          return [];
        }
      })(),
      unlockedTrustSpaceUpgrades: (() => {
        try {
          if (typeof gameState.unlockedTrustSpaceUpgrades === 'string') {
            return JSON.parse(gameState.unlockedTrustSpaceUpgrades);
          }
          return gameState.unlockedTrustSpaceUpgrades || [];
        } catch (err) {
          return [];
        }
      })(),
      unlockedEnergySpaceUpgrades: (() => {
        try {
          if (typeof gameState.unlockedEnergySpaceUpgrades === 'string') {
            return JSON.parse(gameState.unlockedEnergySpaceUpgrades);
          }
          return gameState.unlockedEnergySpaceUpgrades || [];
        } catch (err) {
          return [];
        }
      })(),
      
      // Space upgrade bonuses
      spaceInfrastructureBonus: gameState.spaceInfrastructureBonus || 1,
      passiveIncomeRate: gameState.passiveIncomeRate || 0,
      opsGenerationRate: gameState.opsGenerationRate || 0,
      creativityBonus: gameState.creativityBonus || 1,
      costReductionBonus: gameState.costReductionBonus || 1,
      diplomacyBonus: gameState.diplomacyBonus || 1,
      miningEfficiency: gameState.miningEfficiency || 1,
      droneEfficiency: gameState.droneEfficiency || 1,
      factoryEfficiency: gameState.factoryEfficiency || 1,
      explorationSpeed: gameState.explorationSpeed || 1,
      nanobotRepairEnabled: gameState.nanobotRepairEnabled || false
    };
    
    // Log diamond values being returned
    console.log('[LOAD API] Loading game state for user:', session.user.id);
    console.log('[LOAD API] Diamond values:', {
      diamonds: safeGameState.diamonds,
      totalDiamondsSpent: safeGameState.totalDiamondsSpent,
      totalDiamondsPurchased: safeGameState.totalDiamondsPurchased,
      rawDiamonds: gameState?.diamonds
    });
    console.log('[LOAD API] CPU/Memory values:', {
      cpuLevel: safeGameState.cpuLevel,
      cpuCost: safeGameState.cpuCost,
      memory: safeGameState.memory,
      memoryMax: safeGameState.memoryMax,
      memoryCost: safeGameState.memoryCost,
      rawCpuLevel: gameState?.cpuLevel,
      rawMemory: gameState?.memory
    });
    console.log('[LOAD API] Critical values:', {
      paperclips: safeGameState.paperclips,
      rawPaperclips: gameState?.paperclips,
      money: safeGameState.money,
      rawMoney: gameState?.money
    });
    
    console.log('[LOAD API] Space drone values:', {
      wireHarvesters: safeGameState.wireHarvesters,
      oreHarvesters: safeGameState.oreHarvesters,
      factories: safeGameState.factories,
      rawWireHarvesters: gameState?.wireHarvesters,
      rawOreHarvesters: gameState?.oreHarvesters,
      rawFactories: gameState?.factories,
      spaceAgeUnlocked: safeGameState.spaceAgeUnlocked
    });
    
    return NextResponse.json(safeGameState);
  } catch (error) {
    return NextResponse.json(
      { message: "An error occurred while loading the game state" },
      { status: 500 }
    );
  }
}
