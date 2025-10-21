/*
  Warnings:

  - A unique constraint covering the columns `[challengeId,startupId]` on the table `Match` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."Match_challengeId_key";

-- CreateIndex
CREATE UNIQUE INDEX "Match_challengeId_startupId_key" ON "public"."Match"("challengeId", "startupId");
