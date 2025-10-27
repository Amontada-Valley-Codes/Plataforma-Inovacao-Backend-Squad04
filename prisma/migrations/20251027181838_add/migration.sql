-- CreateEnum
CREATE TYPE "public"."statusIdeia" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- DropForeignKey
ALTER TABLE "public"."ChallengeVote" DROP CONSTRAINT "ChallengeVote_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ChallengeVote" DROP CONSTRAINT "ChallengeVote_userId_fkey";

-- AlterTable
ALTER TABLE "public"."Ideia" ADD COLUMN     "status" "public"."statusIdeia" NOT NULL DEFAULT 'PENDING';

-- AddForeignKey
ALTER TABLE "public"."ChallengeVote" ADD CONSTRAINT "ChallengeVote_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ChallengeVote" ADD CONSTRAINT "ChallengeVote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
