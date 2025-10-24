/*
  Warnings:

  - A unique constraint covering the columns `[challengeId]` on the table `TriagemDetalhada` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "TriagemDetalhada_challengeId_key" ON "public"."TriagemDetalhada"("challengeId");
