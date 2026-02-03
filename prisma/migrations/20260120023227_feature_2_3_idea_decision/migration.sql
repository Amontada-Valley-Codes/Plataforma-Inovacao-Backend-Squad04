-- /*
--   Warnings:

--   - You are about to drop the column `area` on the `Challenge` table. All the data in the column will be lost.
--   - You are about to drop the column `description` on the `Challenge` table. All the data in the column will be lost.
--   - You are about to drop the column `endDate` on the `Challenge` table. All the data in the column will be lost.
--   - You are about to drop the column `startDate` on the `Challenge` table. All the data in the column will be lost.
--   - You are about to drop the `ChallengeVote` table. If the table is not empty, all the data it contains will be lost.
--   - Added the required column `currentIndicators` to the `Challenge` table without a default value. This is not possible if the table is not empty.
--   - Added the required column `currentSolution` to the `Challenge` table without a default value. This is not possible if the table is not empty.
--   - Added the required column `expectedImpacts` to the `Challenge` table without a default value. This is not possible if the table is not empty.
--   - Added the required column `initialConstraints` to the `Challenge` table without a default value. This is not possible if the table is not empty.
--   - Added the required column `problemDescription` to the `Challenge` table without a default value. This is not possible if the table is not empty.
--   - Added the required column `problemDuration` to the `Challenge` table without a default value. This is not possible if the table is not empty.
--   - Added the required column `problemRelevance` to the `Challenge` table without a default value. This is not possible if the table is not empty.
--   - Added the required column `proponentArea` to the `Challenge` table without a default value. This is not possible if the table is not empty.
--   - Added the required column `proponentEmail` to the `Challenge` table without a default value. This is not possible if the table is not empty.
--   - Added the required column `proponentName` to the `Challenge` table without a default value. This is not possible if the table is not empty.
--   - Added the required column `proponentParticipation` to the `Challenge` table without a default value. This is not possible if the table is not empty.

-- */
-- -- CreateEnum
-- -- CREATE TYPE "ProponentParticipation" AS ENUM ('IDEATOR', 'COLLABORATOR', 'PROJECT_LEAD', 'OBSERVER', 'NO_PARTICIPATION');

-- -- CreateEnum
-- -- CREATE TYPE "StrategicRelevance" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- -- CreateEnum
-- -- CREATE TYPE "QuestionType" AS ENUM ('TEXT', 'NUMBER', 'SELECT', 'OPTION', 'CHECKBOX');

-- -- CreateEnum
-- -- CREATE TYPE "IdeiaDecisionType" AS ENUM ('APPROVED', 'REJECTED', 'ADJUSTMENT_REQUESTED');

-- -- AlterEnum
-- -- This migration adds more than one value to an enum.
-- -- With PostgreSQL versions 11 and earlier, this is not possible
-- -- in a single migration. This can be worked around by creating
-- -- multiple migrations, each migration adding only one value to
-- -- the enum.


-- ALTER TYPE "ChallengeStatus" ADD VALUE 'FUTURE_BACKLOG';
-- ALTER TYPE "ChallengeStatus" ADD VALUE 'PENDING';

-- -- AlterEnum
-- ALTER TYPE "statusIdeia" ADD VALUE 'ADJUSTMENT_REQUESTED';

-- -- DropForeignKey
-- ALTER TABLE "ChallengeVote" DROP CONSTRAINT "ChallengeVote_challengeId_fkey";

-- -- DropForeignKey
-- ALTER TABLE "ChallengeVote" DROP CONSTRAINT "ChallengeVote_userId_fkey";

-- -- AlterTable
-- ALTER TABLE "Challenge" DROP COLUMN "area",
-- DROP COLUMN "description",
-- DROP COLUMN "endDate",
-- DROP COLUMN "startDate",
-- ADD COLUMN     "currentIndicators" TEXT NOT NULL,
-- ADD COLUMN     "currentSolution" TEXT NOT NULL,
-- ADD COLUMN     "expectedImpacts" TEXT NOT NULL,
-- ADD COLUMN     "initialConstraints" TEXT NOT NULL,
-- ADD COLUMN     "involvedAreas" "CompanySector"[],
-- ADD COLUMN     "problemDescription" TEXT NOT NULL,
-- ADD COLUMN     "problemDuration" TEXT NOT NULL,
-- ADD COLUMN     "problemRelevance" TEXT NOT NULL,
-- ADD COLUMN     "proponentArea" "CompanySector" NOT NULL,
-- ADD COLUMN     "proponentEmail" TEXT NOT NULL,
-- ADD COLUMN     "proponentName" TEXT NOT NULL,
-- ADD COLUMN     "proponentParticipation" "ProponentParticipation" NOT NULL;

-- -- AlterTable
-- ALTER TABLE "PasswordReset" ADD COLUMN     "phone" TEXT;

-- -- DropTable
-- DROP TABLE "ChallengeVote";

-- -- CreateTable
-- CREATE TABLE "PreScreening" (
--     "id" TEXT NOT NULL,
--     "challengeId" TEXT NOT NULL,
--     "alignmentJustification" TEXT NOT NULL,
--     "strategicRelevance" "StrategicRelevance" NOT NULL,
--     "notes" TEXT,
--     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "updatedAt" TIMESTAMP(3) NOT NULL,

--     CONSTRAINT "PreScreening_pkey" PRIMARY KEY ("id")
-- );

-- -- CreateTable
-- CREATE TABLE "StrategicObjective" (
--     "id" TEXT NOT NULL,
--     "title" TEXT NOT NULL,
--     "description" TEXT NOT NULL,
--     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "updatedAt" TIMESTAMP(3) NOT NULL,

--     CONSTRAINT "StrategicObjective_pkey" PRIMARY KEY ("id")
-- );

-- -- CreateTable
-- CREATE TABLE "ChallengeStrategicObjective" (
--     "id" TEXT NOT NULL,
--     "challengeId" TEXT NOT NULL,
--     "strategicObjectiveId" TEXT NOT NULL,
--     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

--     CONSTRAINT "ChallengeStrategicObjective_pkey" PRIMARY KEY ("id")
-- );

-- -- CreateTable
-- CREATE TABLE "Form" (
--     "id" TEXT NOT NULL,
--     "challengeId" TEXT NOT NULL,
--     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "updatedAt" TIMESTAMP(3) NOT NULL,

--     CONSTRAINT "Form_pkey" PRIMARY KEY ("id")
-- );

-- -- CreateTable
-- CREATE TABLE "QuestionForm" (
--     "id" TEXT NOT NULL,
--     "title" TEXT NOT NULL,
--     "type" "QuestionType" NOT NULL,
--     "required" BOOLEAN NOT NULL DEFAULT false,
--     "order" INTEGER NOT NULL,
--     "options" JSONB,
--     "formId" TEXT NOT NULL,
--     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "updatedAt" TIMESTAMP(3) NOT NULL,

--     CONSTRAINT "QuestionForm_pkey" PRIMARY KEY ("id")
-- );

-- -- CreateTable
-- CREATE TABLE "FormResponse" (
--     "id" TEXT NOT NULL,
--     "formId" TEXT NOT NULL,
--     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

--     CONSTRAINT "FormResponse_pkey" PRIMARY KEY ("id")
-- );

-- -- CreateTable
-- CREATE TABLE "QuestionResponse" (
--     "id" TEXT NOT NULL,
--     "formResponseId" TEXT NOT NULL,
--     "questionId" TEXT NOT NULL,
--     "value" TEXT NOT NULL,

--     CONSTRAINT "QuestionResponse_pkey" PRIMARY KEY ("id")
-- );

-- -- CreateTable
-- CREATE TABLE "IdeiaDecision" (
--     "id" TEXT NOT NULL,
--     "ideiaId" TEXT NOT NULL,
--     "decidedById" TEXT NOT NULL,
--     "decision" "IdeiaDecisionType" NOT NULL,
--     "justification" TEXT,
--     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

--     CONSTRAINT "IdeiaDecision_pkey" PRIMARY KEY ("id")
-- );

-- -- CreateIndex
-- CREATE UNIQUE INDEX "ChallengeStrategicObjective_challengeId_strategicObjectiveI_key" ON "ChallengeStrategicObjective"("challengeId", "strategicObjectiveId");

-- -- CreateIndex
-- CREATE UNIQUE INDEX "QuestionForm_formId_order_key" ON "QuestionForm"("formId", "order");

-- -- CreateIndex
-- CREATE INDEX "IdeiaDecision_ideiaId_idx" ON "IdeiaDecision"("ideiaId");

-- -- AddForeignKey
-- ALTER TABLE "PreScreening" ADD CONSTRAINT "PreScreening_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- -- AddForeignKey
-- ALTER TABLE "ChallengeStrategicObjective" ADD CONSTRAINT "ChallengeStrategicObjective_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- -- AddForeignKey
-- ALTER TABLE "ChallengeStrategicObjective" ADD CONSTRAINT "ChallengeStrategicObjective_strategicObjectiveId_fkey" FOREIGN KEY ("strategicObjectiveId") REFERENCES "StrategicObjective"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- -- AddForeignKey
-- ALTER TABLE "Form" ADD CONSTRAINT "Form_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- -- AddForeignKey
-- ALTER TABLE "QuestionForm" ADD CONSTRAINT "QuestionForm_formId_fkey" FOREIGN KEY ("formId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- -- AddForeignKey
-- ALTER TABLE "FormResponse" ADD CONSTRAINT "FormResponse_formId_fkey" FOREIGN KEY ("formId") REFERENCES "Form"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- -- AddForeignKey
-- ALTER TABLE "QuestionResponse" ADD CONSTRAINT "QuestionResponse_formResponseId_fkey" FOREIGN KEY ("formResponseId") REFERENCES "FormResponse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- -- AddForeignKey
-- ALTER TABLE "QuestionResponse" ADD CONSTRAINT "QuestionResponse_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "QuestionForm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- -- AddForeignKey
-- ALTER TABLE "IdeiaDecision" ADD CONSTRAINT "IdeiaDecision_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- -- AddForeignKey
-- ALTER TABLE "IdeiaDecision" ADD CONSTRAINT "IdeiaDecision_decidedById_fkey" FOREIGN KEY ("decidedById") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
