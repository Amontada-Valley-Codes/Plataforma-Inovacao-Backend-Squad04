-- CreateTable
CREATE TABLE "StatusReport" (
    "id" TEXT NOT NULL,
    "advances_of_the_Week" TEXT NOT NULL,
    "problemsFound" TEXT NOT NULL,
    "nextSteps" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StatusReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StatusReportEmailHistory" (
    "id" TEXT NOT NULL,
    "statusReportId" TEXT NOT NULL,
    "recipients" JSONB NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentBy" TEXT,

    CONSTRAINT "StatusReportEmailHistory_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "StatusReport" ADD CONSTRAINT "StatusReport_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StatusReportEmailHistory" ADD CONSTRAINT "StatusReportEmailHistory_statusReportId_fkey" FOREIGN KEY ("statusReportId") REFERENCES "StatusReport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
