/*
  Warnings:

  - A unique constraint covering the columns `[token]` on the table `Convite` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `token` to the `Convite` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Convite" ADD COLUMN     "token" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Convite_token_key" ON "public"."Convite"("token");
