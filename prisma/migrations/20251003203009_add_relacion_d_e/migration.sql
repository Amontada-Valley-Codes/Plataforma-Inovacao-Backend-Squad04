-- AlterTable
ALTER TABLE "public"."Challenge" ADD COLUMN     "enterpriseId" TEXT;

-- AddForeignKey
ALTER TABLE "public"."Challenge" ADD CONSTRAINT "Challenge_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE SET NULL ON UPDATE CASCADE;
