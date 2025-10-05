/*
  Warnings:

  - Made the column `enterpriseId` on table `Challenge` required. This step will fail if there are existing NULL values in that column.
  - Made the column `usersId` on table `Challenge` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "public"."request_status" AS ENUM ('PENDING', 'REVIEW', 'DENIED');

-- DropForeignKey
ALTER TABLE "public"."Challenge" DROP CONSTRAINT "Challenge_enterpriseId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Challenge" DROP CONSTRAINT "Challenge_usersId_fkey";

-- AlterTable
ALTER TABLE "public"."Challenge" ALTER COLUMN "enterpriseId" SET NOT NULL,
ALTER COLUMN "usersId" SET NOT NULL;

-- AlterTable
ALTER TABLE "public"."Enterprise" ADD COLUMN     "status" "public"."request_status" DEFAULT 'PENDING';

-- AddForeignKey
ALTER TABLE "public"."Challenge" ADD CONSTRAINT "Challenge_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Challenge" ADD CONSTRAINT "Challenge_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
