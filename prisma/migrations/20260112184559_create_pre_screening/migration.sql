/*
  Warnings:

  - You are about to drop the `ChallengeVote` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "StrategicRelevance" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ChallengeStatus" ADD VALUE 'FUTURE_BACKLOG';
ALTER TYPE "ChallengeStatus" ADD VALUE 'PENDING';

-- DropForeignKey
ALTER TABLE "ChallengeVote" DROP CONSTRAINT "ChallengeVote_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "ChallengeVote" DROP CONSTRAINT "ChallengeVote_userId_fkey";

-- DropTable
DROP TABLE "ChallengeVote";

-- CreateTable
CREATE TABLE "PreScreening" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "alignmentJustification" TEXT NOT NULL,
    "strategicRelevance" "StrategicRelevance" NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PreScreening_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PreScreening" ADD CONSTRAINT "PreScreening_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;
