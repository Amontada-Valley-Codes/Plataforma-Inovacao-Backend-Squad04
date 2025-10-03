/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `Enterprise` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,challengeId]` on the table `Ideia` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `expiresAt` to the `Convite` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Convite" ADD COLUMN     "expiresAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Enterprise_email_key" ON "public"."Enterprise"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Ideia_userId_challengeId_key" ON "public"."Ideia"("userId", "challengeId");
