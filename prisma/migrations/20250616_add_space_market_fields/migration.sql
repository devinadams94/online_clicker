-- Add Space Market fields
ALTER TABLE "GameState" ADD COLUMN "spaceMarketDemand" REAL DEFAULT 100;
ALTER TABLE "GameState" ADD COLUMN "spaceMarketMaxDemand" REAL DEFAULT 500;
ALTER TABLE "GameState" ADD COLUMN "spaceMarketMinDemand" REAL DEFAULT 10;
ALTER TABLE "GameState" ADD COLUMN "spacePaperclipPrice" REAL DEFAULT 0.50;
ALTER TABLE "GameState" ADD COLUMN "spaceAerogradePrice" REAL DEFAULT 50.00;
ALTER TABLE "GameState" ADD COLUMN "spaceOrePrice" REAL DEFAULT 5.00;
ALTER TABLE "GameState" ADD COLUMN "spaceWirePrice" REAL DEFAULT 10.00;
ALTER TABLE "GameState" ADD COLUMN "spacePaperclipsSold" REAL DEFAULT 0;
ALTER TABLE "GameState" ADD COLUMN "spaceAerogradeSold" REAL DEFAULT 0;
ALTER TABLE "GameState" ADD COLUMN "spaceOreSold" REAL DEFAULT 0;
ALTER TABLE "GameState" ADD COLUMN "spaceWireSold" REAL DEFAULT 0;
ALTER TABLE "GameState" ADD COLUMN "spaceTotalSales" REAL DEFAULT 0;
ALTER TABLE "GameState" ADD COLUMN "spaceMarketTrend" REAL DEFAULT 0;
ALTER TABLE "GameState" ADD COLUMN "spaceMarketVolatility" REAL DEFAULT 0.20;
ALTER TABLE "GameState" ADD COLUMN "energyConsumedPerSecond" REAL DEFAULT 0;
ALTER TABLE "GameState" ADD COLUMN "spaceAutoSellEnabled" BOOLEAN DEFAULT false;
ALTER TABLE "GameState" ADD COLUMN "spaceAutoSellUnlocked" BOOLEAN DEFAULT false;
ALTER TABLE "GameState" ADD COLUMN "spaceSmartPricingEnabled" BOOLEAN DEFAULT false;
ALTER TABLE "GameState" ADD COLUMN "spaceSmartPricingUnlocked" BOOLEAN DEFAULT false;

-- Add Play time tracking fields
ALTER TABLE "GameState" ADD COLUMN "activePlayTime" REAL DEFAULT 0;
ALTER TABLE "GameState" ADD COLUMN "lastDiamondRewardTime" REAL DEFAULT 0;