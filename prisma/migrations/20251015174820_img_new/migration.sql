/*
  Warnings:

  - You are about to drop the column `images` on the `Users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Users" DROP COLUMN "images",
ADD COLUMN     "image" JSONB;
