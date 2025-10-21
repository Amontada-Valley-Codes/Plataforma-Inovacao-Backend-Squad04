/*
  Warnings:

  - Added the required column `tipoApi` to the `TriagemDetalhada` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."TipoApi" AS ENUM ('NENHUMA', 'API_EXTERNA', 'API_INTERNA', 'OUTRO');

-- AlterTable
ALTER TABLE "public"."TriagemDetalhada" ADD COLUMN     "tipoApi" "public"."TipoApi" NOT NULL;
