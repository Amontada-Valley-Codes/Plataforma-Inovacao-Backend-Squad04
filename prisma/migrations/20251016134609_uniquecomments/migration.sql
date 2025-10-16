/*
  Warnings:

  - A unique constraint covering the columns `[context,userId,challengeId]` on the table `Comments_funnel` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Comments_funnel_context_userId_challengeId_key" ON "public"."Comments_funnel"("context", "userId", "challengeId");
