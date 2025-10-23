-- DropForeignKey
ALTER TABLE "public"."ChallengeVote" DROP CONSTRAINT "ChallengeVote_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ChallengeVote" DROP CONSTRAINT "ChallengeVote_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TriagemDetalhada" DROP CONSTRAINT "TriagemDetalhada_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TriagemDetalhada" DROP CONSTRAINT "TriagemDetalhada_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TriagemVoto" DROP CONSTRAINT "TriagemVoto_triagemId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TriagemVoto" DROP CONSTRAINT "TriagemVoto_userId_fkey";

-- AddForeignKey
ALTER TABLE "public"."TriagemDetalhada" ADD CONSTRAINT "TriagemDetalhada_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TriagemDetalhada" ADD CONSTRAINT "TriagemDetalhada_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TriagemVoto" ADD CONSTRAINT "TriagemVoto_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TriagemVoto" ADD CONSTRAINT "TriagemVoto_triagemId_fkey" FOREIGN KEY ("triagemId") REFERENCES "public"."TriagemDetalhada"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ChallengeVote" ADD CONSTRAINT "ChallengeVote_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ChallengeVote" ADD CONSTRAINT "ChallengeVote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
