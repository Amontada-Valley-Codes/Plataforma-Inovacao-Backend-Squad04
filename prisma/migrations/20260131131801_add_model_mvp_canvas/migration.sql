/*
  Warnings:

  - Added the required column `mvpCanvasId` to the `Kpis` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Kpis" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "metric" TEXT,
ADD COLUMN     "mvpCanvasId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "MvpCanvas" (
    "id" TEXT NOT NULL,
    "targetAudience" TEXT NOT NULL,
    "valueProposal" TEXT NOT NULL,
    "features" TEXT NOT NULL,
    "resources" JSONB NOT NULL,
    "challengeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MvpCanvas_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Kpis" ADD CONSTRAINT "Kpis_mvpCanvasId_fkey" FOREIGN KEY ("mvpCanvasId") REFERENCES "MvpCanvas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MvpCanvas" ADD CONSTRAINT "MvpCanvas_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;
