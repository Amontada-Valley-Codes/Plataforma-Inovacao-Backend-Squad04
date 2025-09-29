/*
  Warnings:

  - You are about to drop the column `type_user` on the `Invitation` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Invitation" DROP COLUMN "type_user",
ADD COLUMN     "user_type" "public"."UserType" NOT NULL DEFAULT 'COMMON';
