-- CreateEnum
CREATE TYPE "public"."statusChallenge" AS ENUM ('GERACAO', 'PRE_TRIAGEM', 'IDEACAO', 'TRIAGEM_DETALHADA', 'EXPERIMENTACAO');

-- AlterTable
ALTER TABLE "public"."Challenge" ADD COLUMN     "status" "public"."statusChallenge" NOT NULL DEFAULT 'GERACAO';
