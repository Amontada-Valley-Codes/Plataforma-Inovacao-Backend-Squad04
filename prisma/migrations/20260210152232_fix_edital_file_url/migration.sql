/*
  Warnings:

  - The `selectionCriteria` column on the `BuyMaterialization` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `editalFileUrl` on the `BuyMaterialization` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "BuyMaterialization" DROP COLUMN "selectionCriteria",
ADD COLUMN     "selectionCriteria" TEXT[],
DROP COLUMN "editalFileUrl",
ADD COLUMN     "editalFileUrl" JSONB NOT NULL;
