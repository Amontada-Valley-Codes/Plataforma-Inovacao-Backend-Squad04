/*
  Warnings:

  - The `problems_solved` column on the `Startup` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `technologies_used` column on the `Startup` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "public"."ProblemSolved" AS ENUM ('EDUCATION', 'HEALTHCARE', 'FINANCE', 'ENVIRONMENT', 'TRANSPORT', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."TechnologyUsed" AS ENUM ('AI', 'BLOCKCHAIN', 'IOT', 'CLOUD', 'BIG_DATA', 'BIOTECH', 'OTHER');

-- AlterTable
ALTER TABLE "public"."Startup" DROP COLUMN "problems_solved",
ADD COLUMN     "problems_solved" "public"."ProblemSolved"[],
DROP COLUMN "technologies_used",
ADD COLUMN     "technologies_used" "public"."TechnologyUsed"[];
