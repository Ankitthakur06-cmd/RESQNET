-- Synchronise the Prisma schema with the existing B1/B2 database.
--
-- This migration intentionally preserves the existing five-state SOS
-- lifecycle:
-- PENDING -> ASSIGNED -> EN_ROUTE -> ON_SCENE -> RESOLVED
--
-- The columns use defaults so existing SOS/User rows remain valid.

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "teamNumber" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "User_teamNumber_key"
  ON "User"("teamNumber");

ALTER TABLE "SOSRequest"
  ADD COLUMN IF NOT EXISTS "emergencyType" TEXT NOT NULL DEFAULT 'Other';

ALTER TABLE "SOSRequest"
  ADD COLUMN IF NOT EXISTS "peopleAffected" INTEGER NOT NULL DEFAULT 1;
