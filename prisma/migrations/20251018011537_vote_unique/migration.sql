/*
  Warnings:

  - A unique constraint covering the columns `[challengeId,userId]` on the table `ChallengeVote` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ChallengeVote_challengeId_userId_key" ON "public"."ChallengeVote"("challengeId", "userId");
