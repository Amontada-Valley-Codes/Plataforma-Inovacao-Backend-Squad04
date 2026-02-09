-- AlterTable
ALTER TABLE "public"."Challenge" ADD COLUMN     "confidenceScore" INTEGER,
ADD COLUMN     "easeScore" INTEGER,
ADD COLUMN     "finalIceScore" DOUBLE PRECISION,
ADD COLUMN     "impactScore" INTEGER;

-- CreateTable
CREATE TABLE "public"."IceConfig" (
    "id" TEXT NOT NULL,
    "enterpriseId" TEXT NOT NULL,
    "weightImpact" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "weightConfidence" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "weightEase" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "cutoffPoint" DOUBLE PRECISION NOT NULL DEFAULT 10.0,

    CONSTRAINT "IceConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "IceConfig_enterpriseId_key" ON "public"."IceConfig"("enterpriseId");

-- AddForeignKey
ALTER TABLE "public"."IceConfig" ADD CONSTRAINT "IceConfig_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
