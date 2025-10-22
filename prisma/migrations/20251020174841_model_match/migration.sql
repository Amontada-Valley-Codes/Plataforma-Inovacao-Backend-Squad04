-- CreateTable
CREATE TABLE "public"."Match" (
    "id" TEXT NOT NULL,
    "accept" "public"."request_status" NOT NULL DEFAULT 'PENDING',
    "invite" "public"."request_status" NOT NULL DEFAULT 'PENDING',
    "challengeId" TEXT NOT NULL,
    "enterpriseId" TEXT,
    "startupId" TEXT,

    CONSTRAINT "Match_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Match_challengeId_key" ON "public"."Match"("challengeId");

-- AddForeignKey
ALTER TABLE "public"."Match" ADD CONSTRAINT "Match_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Match" ADD CONSTRAINT "Match_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Match" ADD CONSTRAINT "Match_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "public"."Startup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
