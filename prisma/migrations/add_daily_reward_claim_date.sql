
BEGIN;

-- Tambahkan kolom tanggal klaim.
ALTER TABLE "UserDailyReward"
ADD COLUMN "claimDate" DATE;

-- Isi tanggal berdasarkan zona waktu masing-masing pengguna.
-- Jika zona waktu tidak valid, gunakan Asia/Jakarta.
UPDATE "UserDailyReward" AS reward
SET "claimDate" = (
  (
    reward."claimedAt" AT TIME ZONE 'UTC'
  ) AT TIME ZONE COALESCE(
    (
      SELECT timezone_name.name
      FROM pg_timezone_names AS timezone_name
      WHERE timezone_name.name = NULLIF("User"."timezone", '')
      LIMIT 1
    ),
    'Asia/Jakarta'
  )
)::date
FROM "User"
WHERE "User".id = reward."userId";

-- Pastikan tidak ada klaim ganda pada tanggal yang sama.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "UserDailyReward"
    GROUP BY "userId", "claimDate"
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION
      'Migration stopped: duplicate daily reward claims found. No records were deleted.';
  END IF;
END $$;

ALTER TABLE "UserDailyReward"
ALTER COLUMN "claimDate" SET NOT NULL;

-- Ganti aturan unik lama.
DROP INDEX IF EXISTS "UserDailyReward_userId_rewardId_key";

CREATE UNIQUE INDEX "UserDailyReward_userId_claimDate_key"
ON "UserDailyReward" ("userId", "claimDate");

CREATE INDEX "UserDailyReward_userId_claimedAt_idx"
ON "UserDailyReward" ("userId", "claimedAt");

COMMIT;
