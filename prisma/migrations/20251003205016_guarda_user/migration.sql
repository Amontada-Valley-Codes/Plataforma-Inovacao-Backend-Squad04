-- AlterTable
ALTER TABLE "public"."Challenge" ADD COLUMN     "usersId" TEXT;

-- AddForeignKey
ALTER TABLE "public"."Challenge" ADD CONSTRAINT "Challenge_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "public"."Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
