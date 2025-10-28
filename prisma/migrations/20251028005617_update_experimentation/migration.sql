/*
  Warnings:

  - Added the required column `usersId` to the `experimentation` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `responsible` on the `experimentation` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "public"."experimentation" ADD COLUMN     "usersId" TEXT NOT NULL,
DROP COLUMN "responsible",
ADD COLUMN     "responsible" JSONB NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."experimentation" ADD CONSTRAINT "experimentation_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
