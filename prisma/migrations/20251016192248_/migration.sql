-- CreateTable
CREATE TABLE "public"."TriagemDetalhada" (
    "id" TEXT NOT NULL,
    "api" TEXT NOT NULL,
    "stackes" TEXT NOT NULL,
    "numeroDeSprints" TEXT NOT NULL,
    "viabilidade_tecnica" INTEGER NOT NULL,
    "investimento" TEXT NOT NULL,
    "custo" TEXT NOT NULL,
    "beneficiosMensal" TEXT NOT NULL,
    "Impacto_financeiro" INTEGER NOT NULL,
    "pilarEstrategico" TEXT NOT NULL,
    "Aderencia_estrategica" INTEGER NOT NULL,
    "principalRisco" TEXT NOT NULL,
    "mitigacao" TEXT NOT NULL,
    "responsavel" TEXT NOT NULL,
    "prazo" TIMESTAMP(3) NOT NULL,
    "Risco" INTEGER NOT NULL,
    "problema" TEXT NOT NULL,
    "solucao" TEXT NOT NULL,
    "beneficios" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "TriagemDetalhada_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."TriagemDetalhada" ADD CONSTRAINT "TriagemDetalhada_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TriagemDetalhada" ADD CONSTRAINT "TriagemDetalhada_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
