/*
  Warnings:

  - Added the required column `enterpriseId` to the `Comments_funnel` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Comments_funnel" ADD COLUMN     "enterpriseId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Comments_funnel" ADD CONSTRAINT "Comments_funnel_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;
