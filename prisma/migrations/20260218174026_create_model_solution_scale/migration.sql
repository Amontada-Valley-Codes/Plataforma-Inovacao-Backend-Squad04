-- CreateTable
CREATE TABLE "SolutionScale" (
    "id" TEXT NOT NULL,
    "totalCost" INTEGER NOT NULL,
    "expectedFinancialBenefit" INTEGER NOT NULL,
    "benefitDescription" TEXT NOT NULL,
    "risksAndMitigations" TEXT[],
    "rolloutScope" TEXT,
    "executiveSummary" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "challengeId" TEXT NOT NULL,

    CONSTRAINT "SolutionScale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_SolutionScaleStakeholders" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_SolutionScaleStakeholders_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "SolutionScale_challengeId_key" ON "SolutionScale"("challengeId");

-- CreateIndex
CREATE INDEX "_SolutionScaleStakeholders_B_index" ON "_SolutionScaleStakeholders"("B");

-- AddForeignKey
ALTER TABLE "SolutionScale" ADD CONSTRAINT "SolutionScale_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SolutionScaleStakeholders" ADD CONSTRAINT "_SolutionScaleStakeholders_A_fkey" FOREIGN KEY ("A") REFERENCES "SolutionScale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SolutionScaleStakeholders" ADD CONSTRAINT "_SolutionScaleStakeholders_B_fkey" FOREIGN KEY ("B") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
