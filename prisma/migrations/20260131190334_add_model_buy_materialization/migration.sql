-- CreateEnum
CREATE TYPE "BuyStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED');

-- CreateTable
CREATE TABLE "BuyMaterialization" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "hmwProblem" TEXT NOT NULL,
    "selectionCriteria" JSONB NOT NULL,
    "challengeRules" TEXT NOT NULL,
    "editalFileUrl" TEXT NOT NULL,
    "status" "BuyStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BuyMaterialization_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "BuyMaterialization" ADD CONSTRAINT "BuyMaterialization_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;
