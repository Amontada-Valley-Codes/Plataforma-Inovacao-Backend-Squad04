-- CreateEnum
CREATE TYPE "IdeiaDecisionType" AS ENUM ('APPROVED', 'REJECTED', 'ADJUSTMENT_REQUESTED');

-- CreateEnum
CREATE TYPE "PapelStakeholder" AS ENUM ('RESPONSAVEL', 'APOIO', 'APROVADOR');

-- AlterEnum
ALTER TYPE "statusIdeia" ADD VALUE 'ADJUSTMENT_REQUESTED';

-- CreateTable
CREATE TABLE "IdeiaDecision" (
    "id" TEXT NOT NULL,
    "ideiaId" TEXT NOT NULL,
    "decidedById" TEXT NOT NULL,
    "decision" "IdeiaDecisionType" NOT NULL,
    "justification" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdeiaDecision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolloutEscopo" (
    "id" TEXT NOT NULL,
    "escopo" TEXT NOT NULL,
    "ideiaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RolloutEscopo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolloutCronograma" (
    "id" TEXT NOT NULL,
    "ideiaId" TEXT NOT NULL,
    "fase" TEXT NOT NULL,
    "dataInicio" TIMESTAMP(3) NOT NULL,
    "dataFim" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RolloutCronograma_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolloutStakeholder" (
    "id" TEXT NOT NULL,
    "ideiaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "papel" "PapelStakeholder" NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RolloutStakeholder_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IdeiaDecision_ideiaId_idx" ON "IdeiaDecision"("ideiaId");

-- CreateIndex
CREATE INDEX "RolloutCronograma_ideiaId_idx" ON "RolloutCronograma"("ideiaId");

-- CreateIndex
CREATE INDEX "RolloutStakeholder_ideiaId_idx" ON "RolloutStakeholder"("ideiaId");

-- AddForeignKey
ALTER TABLE "IdeiaDecision" ADD CONSTRAINT "IdeiaDecision_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeiaDecision" ADD CONSTRAINT "IdeiaDecision_decidedById_fkey" FOREIGN KEY ("decidedById") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolloutEscopo" ADD CONSTRAINT "RolloutEscopo_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolloutCronograma" ADD CONSTRAINT "RolloutCronograma_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolloutStakeholder" ADD CONSTRAINT "RolloutStakeholder_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;
