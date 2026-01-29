-- CreateEnum
CREATE TYPE "InitiativeVisibility" AS ENUM ('PUBLIC', 'PRIVATE');

-- CreateTable
CREATE TABLE "OnePageSolution" (
    "id" TEXT NOT NULL,
    "ideiaId" TEXT NOT NULL,
    "valueProposition" VARCHAR(500) NOT NULL,
    "impactEvaluation" JSONB NOT NULL,
    "iceConfiguration" JSONB NOT NULL,
    "finalIceScore" DOUBLE PRECISION,
    "cutoffApproved" BOOLEAN,
    "visibility" "InitiativeVisibility" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OnePageSolution_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OnePageSolution_ideiaId_key" ON "OnePageSolution"("ideiaId");

-- AddForeignKey
ALTER TABLE "OnePageSolution" ADD CONSTRAINT "OnePageSolution_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;
