-- CreateEnum
CREATE TYPE "public"."segment" AS ENUM ('TECNOLOGIA', 'FINANCAS', 'SAUDE', 'ADMINISTRATIVO', 'TURISMO', 'SEGURANCA', 'EDUCACAO');

-- CreateEnum
CREATE TYPE "public"."maturity" AS ENUM ('IDEACAO', 'OPERACAO', 'TRACAO', 'ESCALA');

-- CreateTable
CREATE TABLE "public"."Startup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "industry_segment" "public"."segment" NOT NULL,
    "problems_solved" TEXT[],
    "technologies_used" TEXT[],
    "maturity_stage" "public"."maturity" NOT NULL,
    "location" TEXT NOT NULL,
    "founders" TEXT[],
    "pitch" TEXT NOT NULL,
    "useful_links" JSONB NOT NULL,

    CONSTRAINT "Startup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Startup_cnpj_key" ON "public"."Startup"("cnpj");
