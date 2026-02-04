-- CreateTable
CREATE TABLE "FinalScaleReport" (
    "id" TEXT NOT NULL,
    "ideiaId" TEXT NOT NULL,
    "executiveSummary" VARCHAR(1000) NOT NULL,
    "committeeApproved" BOOLEAN NOT NULL,
    "businessCaseOk" BOOLEAN NOT NULL,
    "operationalViable" BOOLEAN NOT NULL,
    "strategicAligned" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FinalScaleReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FinalScaleReport_ideiaId_key" ON "FinalScaleReport"("ideiaId");

-- AddForeignKey
ALTER TABLE "FinalScaleReport" ADD CONSTRAINT "FinalScaleReport_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;
