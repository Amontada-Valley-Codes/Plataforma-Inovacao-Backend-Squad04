/*
  Warnings:

  - The `responsible` column on the `experimentation` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "public"."experimentation" DROP COLUMN "responsible",
ADD COLUMN     "responsible" TEXT[];
