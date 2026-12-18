
CREATE TABLE "SeriesRating" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "seriesId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SeriesRating_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SeriesRating_rating_check" CHECK ("rating" >= 1 AND "rating" <= 5)
);

CREATE UNIQUE INDEX "SeriesRating_userId_seriesId_key"
ON "SeriesRating"("userId", "seriesId");

CREATE INDEX "SeriesRating_seriesId_idx"
ON "SeriesRating"("seriesId");

ALTER TABLE "SeriesRating"
ADD CONSTRAINT "SeriesRating_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SeriesRating"
ADD CONSTRAINT "SeriesRating_seriesId_fkey"
FOREIGN KEY ("seriesId") REFERENCES "Series"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
    
