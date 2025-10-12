/*
  Warnings:

  - A unique constraint covering the columns `[challengeId]` on the table `experimentation` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "experimentation_challengeId_key" ON "public"."experimentation"("challengeId");
