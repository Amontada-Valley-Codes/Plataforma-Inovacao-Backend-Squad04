/*
  Warnings:

  - Added the required column `gestorEmail` to the `Enterprise` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Enterprise" ADD COLUMN     "gestorEmail" TEXT NOT NULL;
