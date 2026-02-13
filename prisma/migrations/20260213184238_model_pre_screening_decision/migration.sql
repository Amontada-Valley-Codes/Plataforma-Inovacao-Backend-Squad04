-- CreateEnum
CREATE TYPE "public"."Decision" AS ENUM ('DISAPPROVE', 'CHANGES_REQUESTED');

-- CreateTable
CREATE TABLE "public"."PreScreeningDecision" (
    "id" TEXT NOT NULL,
    "status" "public"."Decision" NOT NULL,
    "justification" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PreScreeningDecision_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."PreScreeningDecision" ADD CONSTRAINT "PreScreeningDecision_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PreScreeningDecision" ADD CONSTRAINT "PreScreeningDecision_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
