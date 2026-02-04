-- CreateTable
CREATE TABLE "Sponsor" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "sponsorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Sponsor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReleaseExperimentation" (
    "id" TEXT NOT NULL,
    "mvpId" TEXT NOT NULL,
    "approvalStatus" "statusIdeia",
    "userId" TEXT,
    "approvedAt" TIMESTAMP(3),
    "approvedExperimentation" "statusIdeia",
    "comment" TEXT,

    CONSTRAINT "ReleaseExperimentation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Sponsor_challengeId_key" ON "Sponsor"("challengeId");

-- AddForeignKey
ALTER TABLE "Sponsor" ADD CONSTRAINT "Sponsor_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sponsor" ADD CONSTRAINT "Sponsor_sponsorId_fkey" FOREIGN KEY ("sponsorId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReleaseExperimentation" ADD CONSTRAINT "ReleaseExperimentation_mvpId_fkey" FOREIGN KEY ("mvpId") REFERENCES "MvpCanvas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReleaseExperimentation" ADD CONSTRAINT "ReleaseExperimentation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
