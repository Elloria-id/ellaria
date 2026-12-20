CREATE TABLE "TranslationAssignment" (
    "id" TEXT NOT NULL,
    "chapterId" TEXT NOT NULL,
    "translatorId" TEXT NOT NULL,
    "assignedById" TEXT NOT NULL,
    "sourceLanguage" TEXT NOT NULL DEFAULT 'Indonesian',
    "targetLanguage" TEXT NOT NULL,
    "sourceSnapshot" TEXT NOT NULL,
    "translatedContent" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'ASSIGNED',
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "submittedAt" TIMESTAMP(3),

    CONSTRAINT "TranslationAssignment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "TranslationAssignment_chapterId_translatorId_key"
ON "TranslationAssignment"("chapterId", "translatorId");

CREATE INDEX "TranslationAssignment_translatorId_status_idx"
ON "TranslationAssignment"("translatorId", "status");

CREATE INDEX "TranslationAssignment_chapterId_idx"
ON "TranslationAssignment"("chapterId");

ALTER TABLE "TranslationAssignment"
ADD CONSTRAINT "TranslationAssignment_chapterId_fkey"
FOREIGN KEY ("chapterId") REFERENCES "Chapter"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TranslationAssignment"
ADD CONSTRAINT "TranslationAssignment_translatorId_fkey"
FOREIGN KEY ("translatorId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
