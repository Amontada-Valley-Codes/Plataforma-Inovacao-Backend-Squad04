-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('PEOPLE', 'TECHNOLOGY', 'FINANCIAL', 'OTHER');

-- CreateTable
CREATE TABLE "MvpCanvas" (
    "id" TEXT NOT NULL,
    "ideiaId" TEXT NOT NULL,
    "publicoAlvo" VARCHAR(300) NOT NULL,
    "propostaValor" VARCHAR(500) NOT NULL,
    "funcionalidades" TEXT NOT NULL,
    "kpis" JSONB NOT NULL,
    "recursos" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MvpCanvas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MvpCanvasHistory" (
    "id" TEXT NOT NULL,
    "canvasId" TEXT NOT NULL,
    "campo" TEXT NOT NULL,
    "valorAntigo" JSONB,
    "valorNovo" JSONB,
    "alteradoPor" TEXT NOT NULL,
    "alteradoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MvpCanvasHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MvpCanvas_ideiaId_key" ON "MvpCanvas"("ideiaId");

-- CreateIndex
CREATE INDEX "MvpCanvasHistory_canvasId_idx" ON "MvpCanvasHistory"("canvasId");

-- AddForeignKey
ALTER TABLE "MvpCanvas" ADD CONSTRAINT "MvpCanvas_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MvpCanvasHistory" ADD CONSTRAINT "MvpCanvasHistory_canvasId_fkey" FOREIGN KEY ("canvasId") REFERENCES "MvpCanvas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
