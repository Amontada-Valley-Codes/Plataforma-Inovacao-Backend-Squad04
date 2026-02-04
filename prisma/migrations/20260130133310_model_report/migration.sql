-- CreateEnum
CREATE TYPE "public"."RecommendationType" AS ENUM ('SCALE', 'ADJUST', 'CLOSE');

-- AlterTable
ALTER TABLE "public"."Kpis" ADD COLUMN     "reportId" TEXT;

-- CreateTable
CREATE TABLE "public"."PocResultReport" (
    "id" TEXT NOT NULL,
    "executiveSummary" TEXT NOT NULL,
    "learnings" TEXT NOT NULL,
    "recommendation" "public"."RecommendationType" NOT NULL,
    "recommendationTxt" TEXT NOT NULL,
    "pocId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PocResultReport_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."PocResultReport" ADD CONSTRAINT "PocResultReport_pocId_fkey" FOREIGN KEY ("pocId") REFERENCES "public"."Poc"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Kpis" ADD CONSTRAINT "Kpis_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "public"."PocResultReport"("id") ON DELETE SET NULL ON UPDATE CASCADE;
