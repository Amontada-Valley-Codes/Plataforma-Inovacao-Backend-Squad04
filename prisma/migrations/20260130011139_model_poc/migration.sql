/*
  Warnings:

  - You are about to drop the column `experimentationId` on the `Kpis` table. All the data in the column will be lost.
  - You are about to drop the column `deadline` on the `experimentation` table. All the data in the column will be lost.
  - You are about to drop the column `maturityLevel` on the `experimentation` table. All the data in the column will be lost.
  - You are about to drop the column `minDelivery` on the `experimentation` table. All the data in the column will be lost.
  - You are about to drop the column `objective` on the `experimentation` table. All the data in the column will be lost.
  - You are about to drop the column `responsible` on the `experimentation` table. All the data in the column will be lost.
  - You are about to drop the column `testEnvironment` on the `experimentation` table. All the data in the column will be lost.
  - You are about to drop the column `usersId` on the `experimentation` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."HypothesisStatus" AS ENUM ('PENDING', 'VALIDATED', 'INVALIDATED');

-- DropForeignKey
ALTER TABLE "public"."Kpis" DROP CONSTRAINT "Kpis_experimentationId_fkey";

-- DropForeignKey
ALTER TABLE "public"."experimentation" DROP CONSTRAINT "experimentation_usersId_fkey";

-- AlterTable
ALTER TABLE "public"."Kpis" DROP COLUMN "experimentationId";

-- AlterTable
ALTER TABLE "public"."experimentation" DROP COLUMN "deadline",
DROP COLUMN "maturityLevel",
DROP COLUMN "minDelivery",
DROP COLUMN "objective",
DROP COLUMN "responsible",
DROP COLUMN "testEnvironment",
DROP COLUMN "usersId";

-- CreateTable
CREATE TABLE "public"."Poc" (
    "id" TEXT NOT NULL,
    "objective" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "experimentationId" TEXT NOT NULL,

    CONSTRAINT "Poc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PocHypotheses" (
    "id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "public"."HypothesisStatus" NOT NULL DEFAULT 'PENDING',
    "pocId" TEXT NOT NULL,

    CONSTRAINT "PocHypotheses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PoCIndicator" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "target" TEXT,
    "pocId" TEXT NOT NULL,
    "kpiId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoCIndicator_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Poc_experimentationId_key" ON "public"."Poc"("experimentationId");

-- AddForeignKey
ALTER TABLE "public"."Poc" ADD CONSTRAINT "Poc_experimentationId_fkey" FOREIGN KEY ("experimentationId") REFERENCES "public"."experimentation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PocHypotheses" ADD CONSTRAINT "PocHypotheses_pocId_fkey" FOREIGN KEY ("pocId") REFERENCES "public"."Poc"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PoCIndicator" ADD CONSTRAINT "PoCIndicator_pocId_fkey" FOREIGN KEY ("pocId") REFERENCES "public"."Poc"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PoCIndicator" ADD CONSTRAINT "PoCIndicator_kpiId_fkey" FOREIGN KEY ("kpiId") REFERENCES "public"."Kpis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
