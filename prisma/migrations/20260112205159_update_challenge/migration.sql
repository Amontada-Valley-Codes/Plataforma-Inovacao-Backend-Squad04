/*
  Warnings:

  - You are about to drop the column `area` on the `Challenge` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Challenge` table. All the data in the column will be lost.
  - You are about to drop the column `endDate` on the `Challenge` table. All the data in the column will be lost.
  - You are about to drop the column `startDate` on the `Challenge` table. All the data in the column will be lost.
  - Added the required column `currentIndicators` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `currentSolution` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `expectedImpacts` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `initialConstraints` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `problemDescription` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `problemDuration` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `problemRelevance` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proponentArea` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proponentEmail` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proponentName` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proponentParticipation` to the `Challenge` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ProponentParticipation" AS ENUM ('IDEATOR', 'COLLABORATOR', 'PROJECT_LEAD', 'OBSERVER', 'NO_PARTICIPATION');

-- AlterTable
ALTER TABLE "Challenge" DROP COLUMN "area",
DROP COLUMN "description",
DROP COLUMN "endDate",
DROP COLUMN "startDate",
ADD COLUMN     "currentIndicators" TEXT NOT NULL,
ADD COLUMN     "currentSolution" TEXT NOT NULL,
ADD COLUMN     "expectedImpacts" TEXT NOT NULL,
ADD COLUMN     "initialConstraints" TEXT NOT NULL,
ADD COLUMN     "involvedAreas" "CompanySector"[],
ADD COLUMN     "problemDescription" TEXT NOT NULL,
ADD COLUMN     "problemDuration" TEXT NOT NULL,
ADD COLUMN     "problemRelevance" TEXT NOT NULL,
ADD COLUMN     "proponentArea" "CompanySector" NOT NULL,
ADD COLUMN     "proponentEmail" TEXT NOT NULL,
ADD COLUMN     "proponentName" TEXT NOT NULL,
ADD COLUMN     "proponentParticipation" "ProponentParticipation" NOT NULL;

-- CreateTable
CREATE TABLE "ChallengeStrategicObjective" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "strategicObjectiveId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChallengeStrategicObjective_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ChallengeStrategicObjective_challengeId_strategicObjectiveI_key" ON "ChallengeStrategicObjective"("challengeId", "strategicObjectiveId");

-- AddForeignKey
ALTER TABLE "ChallengeStrategicObjective" ADD CONSTRAINT "ChallengeStrategicObjective_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeStrategicObjective" ADD CONSTRAINT "ChallengeStrategicObjective_strategicObjectiveId_fkey" FOREIGN KEY ("strategicObjectiveId") REFERENCES "StrategicObjective"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
