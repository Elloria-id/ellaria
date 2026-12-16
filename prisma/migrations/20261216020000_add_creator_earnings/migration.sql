
-- Creator earnings status
CREATE TYPE "CreatorEarningStatus" AS ENUM (
    'PENDING',
    'AVAILABLE',
    'REVERSED'
);

-- Store the creator's selected Founder-approved revenue scheme
ALTER TABLE "CreatorProfile"
ADD COLUMN "revenueSchemeKey" TEXT;

-- Record each eligible chapter purchase exactly once
CREATE TABLE "CreatorEarning" (
    "id" TEXT NOT NULL,
    "creatorProfileId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "chapterId" TEXT NOT NULL,
    "seriesId" TEXT NOT NULL,
    "sourceTransactionId" TEXT NOT NULL,
    "grossCoins" INTEGER NOT NULL,
    "creatorCoins" INTEGER NOT NULL,
    "platformCoins" INTEGER NOT NULL,
    "creatorSharePercent" DECIMAL(5,2) NOT NULL,
    "status" "CreatorEarningStatus" NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CreatorEarning_pkey" PRIMARY KEY ("id")
);

-- Prevent duplicate earnings for the same purchase
CREATE UNIQUE INDEX "CreatorEarning_sourceTransactionId_key"
ON "CreatorEarning"("sourceTransactionId");

CREATE INDEX "CreatorEarning_creatorProfileId_createdAt_idx"
ON "CreatorEarning"("creatorProfileId", "createdAt");

CREATE INDEX "CreatorEarning_buyerId_createdAt_idx"
ON "CreatorEarning"("buyerId", "createdAt");

CREATE INDEX "CreatorEarning_seriesId_createdAt_idx"
ON "CreatorEarning"("seriesId", "createdAt");

CREATE INDEX "CreatorEarning_status_createdAt_idx"
ON "CreatorEarning"("status", "createdAt");

-- Relations
ALTER TABLE "CreatorEarning"
ADD CONSTRAINT "CreatorEarning_creatorProfileId_fkey"
FOREIGN KEY ("creatorProfileId")
REFERENCES "CreatorProfile"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "CreatorEarning"
ADD CONSTRAINT "CreatorEarning_buyerId_fkey"
FOREIGN KEY ("buyerId")
REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "CreatorEarning"
ADD CONSTRAINT "CreatorEarning_chapterId_fkey"
FOREIGN KEY ("chapterId")
REFERENCES "Chapter"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "CreatorEarning"
ADD CONSTRAINT "CreatorEarning_seriesId_fkey"
FOREIGN KEY ("seriesId")
REFERENCES "Series"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "CreatorEarning"
ADD CONSTRAINT "CreatorEarning_sourceTransactionId_fkey"
FOREIGN KEY ("sourceTransactionId")
REFERENCES "CoinTransaction"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
    
