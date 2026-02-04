/*
  Warnings:

  - You are about to drop the column `reportId` on the `Kpis` table. All the data in the column will be lost.
  - Added the required column `kpis` to the `PocResultReport` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Kpis" DROP CONSTRAINT "Kpis_reportId_fkey";

-- AlterTable
ALTER TABLE "public"."Kpis" DROP COLUMN "reportId";

-- AlterTable
ALTER TABLE "public"."PocResultReport" ADD COLUMN     "kpis" JSONB NOT NULL;
