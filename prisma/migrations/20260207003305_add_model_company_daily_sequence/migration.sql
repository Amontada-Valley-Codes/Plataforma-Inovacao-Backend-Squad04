/*
  Warnings:

  - A unique constraint covering the columns `[ideaIdentifier]` on the table `Challenge` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[companyCode]` on the table `Enterprise` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `ideaIdentifier` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `companyCode` to the `Enterprise` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Challenge" ADD COLUMN     "ideaIdentifier" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Enterprise" ADD COLUMN     "companyCode" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "CompanyDailySequence" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "counter" INTEGER NOT NULL,

    CONSTRAINT "CompanyDailySequence_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CompanyDailySequence_companyId_date_key" ON "CompanyDailySequence"("companyId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "Challenge_ideaIdentifier_key" ON "Challenge"("ideaIdentifier");

-- CreateIndex
CREATE UNIQUE INDEX "Enterprise_companyCode_key" ON "Enterprise"("companyCode");
