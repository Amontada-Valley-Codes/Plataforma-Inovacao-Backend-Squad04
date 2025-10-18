/*
  Warnings:

  - A unique constraint covering the columns `[email,enterpriseId,startupId]` on the table `Convite` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email]` on the table `Startup` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `description` to the `Startup` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `Startup` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Startup` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "public"."typeUser" ADD VALUE 'STARTUP';

-- AlterTable
ALTER TABLE "public"."Convite" ADD COLUMN     "startupId" TEXT,
ALTER COLUMN "enterpriseId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."Startup" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "description" TEXT NOT NULL,
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "status" "public"."request_status" DEFAULT 'PENDING',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."Users" ADD COLUMN     "startupId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Convite_email_enterpriseId_startupId_key" ON "public"."Convite"("email", "enterpriseId", "startupId");

-- CreateIndex
CREATE UNIQUE INDEX "Startup_email_key" ON "public"."Startup"("email");

-- AddForeignKey
ALTER TABLE "public"."Users" ADD CONSTRAINT "Users_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "public"."Startup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Convite" ADD CONSTRAINT "Convite_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "public"."Startup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
