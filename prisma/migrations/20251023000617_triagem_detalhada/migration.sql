-- CreateEnum
CREATE TYPE "public"."TipoApi" AS ENUM ('NENHUMA', 'API_EXTERNA', 'API_INTERNA', 'OUTRO');

-- CreateTable
CREATE TABLE "public"."TriagemDetalhada" (
    "id" TEXT NOT NULL,
    "api" TEXT NOT NULL,
    "tipoApi" "public"."TipoApi" NOT NULL,
    "stackes" TEXT NOT NULL,
    "numeroDeSprints" TEXT NOT NULL,
    "investimento" TEXT NOT NULL,
    "custo" TEXT NOT NULL,
    "beneficiosMensal" TEXT NOT NULL,
    "pilarEstrategico" TEXT NOT NULL,
    "principalRisco" TEXT NOT NULL,
    "mitigacao" TEXT NOT NULL,
    "responsavel" TEXT NOT NULL,
    "prazo" TIMESTAMP(3) NOT NULL,
    "problema" TEXT NOT NULL,
    "solucao" TEXT NOT NULL,
    "beneficios" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "TriagemDetalhada_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."TriagemVoto" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "triagemId" TEXT NOT NULL,
    "viabilidade_tecnica" INTEGER NOT NULL,
    "impacto_financeiro" INTEGER NOT NULL,
    "aderencia_estrategica" INTEGER NOT NULL,
    "risco" INTEGER NOT NULL,

    CONSTRAINT "TriagemVoto_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."TriagemDetalhada" ADD CONSTRAINT "TriagemDetalhada_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TriagemDetalhada" ADD CONSTRAINT "TriagemDetalhada_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TriagemVoto" ADD CONSTRAINT "TriagemVoto_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TriagemVoto" ADD CONSTRAINT "TriagemVoto_triagemId_fkey" FOREIGN KEY ("triagemId") REFERENCES "public"."TriagemDetalhada"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
