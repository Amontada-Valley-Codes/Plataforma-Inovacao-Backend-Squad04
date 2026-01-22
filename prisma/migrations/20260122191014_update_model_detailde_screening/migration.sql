/*
  Warnings:

  - You are about to drop the `TriagemDetalhada` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TriagemVoto` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."TreeType" AS ENUM ('PROBLEM', 'CAUSE', 'EFFECT');

-- DropForeignKey
ALTER TABLE "public"."TriagemDetalhada" DROP CONSTRAINT "TriagemDetalhada_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TriagemDetalhada" DROP CONSTRAINT "TriagemDetalhada_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TriagemVoto" DROP CONSTRAINT "TriagemVoto_triagemId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TriagemVoto" DROP CONSTRAINT "TriagemVoto_userId_fkey";

-- DropTable
DROP TABLE "public"."TriagemDetalhada";

-- DropTable
DROP TABLE "public"."TriagemVoto";

-- DropEnum
DROP TYPE "public"."TipoApi";

-- CreateTable
CREATE TABLE "public"."DetailedScreening" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "enterpriseId" TEXT,

    CONSTRAINT "DetailedScreening_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ImmersionDocument" (
    "id" TEXT NOT NULL,
    "POV" TEXT NOT NULL,
    "HMW" TEXT NOT NULL,
    "stakeholder" "public"."CompanySector"[],
    "evidence" JSONB,
    "screeningId" TEXT NOT NULL,

    CONSTRAINT "ImmersionDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ProblemTree" (
    "id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "type" "public"."TreeType" NOT NULL,
    "immersionId" TEXT NOT NULL,
    "parentId" TEXT,

    CONSTRAINT "ProblemTree_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."MapEmpathy" (
    "id" TEXT NOT NULL,
    "listen" TEXT,
    "see" TEXT,
    "speakAndDo" TEXT,
    "pains" TEXT NOT NULL,
    "gains" TEXT NOT NULL,
    "immersionId" TEXT NOT NULL,

    CONSTRAINT "MapEmpathy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ConceptionDocument" (
    "id" TEXT NOT NULL,
    "ProductOverview" JSONB,
    "SolutionAlternatives" TEXT NOT NULL,
    "MakeorBuy" JSONB,
    "InitialRisks" TEXT NOT NULL,
    "TechnicalCapability" TEXT NOT NULL,
    "FinancialCapacity" TEXT NOT NULL,
    "screeningId" TEXT NOT NULL,

    CONSTRAINT "ConceptionDocument_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."DetailedScreening" ADD CONSTRAINT "DetailedScreening_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DetailedScreening" ADD CONSTRAINT "DetailedScreening_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ImmersionDocument" ADD CONSTRAINT "ImmersionDocument_screeningId_fkey" FOREIGN KEY ("screeningId") REFERENCES "public"."DetailedScreening"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProblemTree" ADD CONSTRAINT "ProblemTree_immersionId_fkey" FOREIGN KEY ("immersionId") REFERENCES "public"."ImmersionDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProblemTree" ADD CONSTRAINT "ProblemTree_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "public"."ProblemTree"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."MapEmpathy" ADD CONSTRAINT "MapEmpathy_immersionId_fkey" FOREIGN KEY ("immersionId") REFERENCES "public"."ImmersionDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ConceptionDocument" ADD CONSTRAINT "ConceptionDocument_screeningId_fkey" FOREIGN KEY ("screeningId") REFERENCES "public"."DetailedScreening"("id") ON DELETE CASCADE ON UPDATE CASCADE;
