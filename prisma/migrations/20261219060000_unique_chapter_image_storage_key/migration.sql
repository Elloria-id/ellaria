-- A storage object may be referenced by only one chapter image record.
CREATE UNIQUE INDEX "ChapterImage_storageKey_key"
ON "ChapterImage"("storageKey");
