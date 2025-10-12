/*
  Warnings:

  - You are about to drop the column `KPIs` on the `experimentation` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."experimentation" DROP COLUMN "KPIs";

-- CreateTable
CREATE TABLE "public"."Kpis" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "experimentationId" TEXT NOT NULL,

    CONSTRAINT "Kpis_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."Kpis" ADD CONSTRAINT "Kpis_experimentationId_fkey" FOREIGN KEY ("experimentationId") REFERENCES "public"."experimentation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
