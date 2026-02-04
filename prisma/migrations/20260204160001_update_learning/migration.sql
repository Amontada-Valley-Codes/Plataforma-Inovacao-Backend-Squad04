/*
  Warnings:

  - The `learnings` column on the `PocResultReport` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "public"."PocResultReport" DROP COLUMN "learnings",
ADD COLUMN     "learnings" TEXT[];
