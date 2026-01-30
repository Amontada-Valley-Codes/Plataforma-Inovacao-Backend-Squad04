/*
  Warnings:

  - You are about to drop the column `formId` on the `FormResponse` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `QuestionForm` table. All the data in the column will be lost.
  - You are about to drop the column `formId` on the `QuestionForm` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `QuestionForm` table. All the data in the column will be lost.
  - You are about to drop the `Form` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[versionId,order]` on the table `QuestionForm` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `challengeFormId` to the `FormResponse` table without a default value. This is not possible if the table is not empty.
  - Added the required column `versionId` to the `QuestionForm` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sector` to the `Users` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ChallengeStrategicObjective" DROP CONSTRAINT "ChallengeStrategicObjective_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "ChallengeStrategicObjective" DROP CONSTRAINT "ChallengeStrategicObjective_strategicObjectiveId_fkey";

-- DropForeignKey
ALTER TABLE "Form" DROP CONSTRAINT "Form_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "FormResponse" DROP CONSTRAINT "FormResponse_formId_fkey";

-- DropForeignKey
ALTER TABLE "QuestionForm" DROP CONSTRAINT "QuestionForm_formId_fkey";

-- DropForeignKey
ALTER TABLE "QuestionResponse" DROP CONSTRAINT "QuestionResponse_formResponseId_fkey";

-- DropIndex
DROP INDEX "QuestionForm_formId_order_key";

-- AlterTable
ALTER TABLE "FormResponse" DROP COLUMN "formId",
ADD COLUMN     "challengeFormId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "QuestionForm" DROP COLUMN "createdAt",
DROP COLUMN "formId",
DROP COLUMN "updatedAt",
ADD COLUMN     "versionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Users" ADD COLUMN     "sector" "CompanySector" NOT NULL;

-- DropTable
DROP TABLE "Form";

-- CreateTable
CREATE TABLE "FormTemplate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FormTemplateVersion" (
    "id" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "templateId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FormTemplateVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChallengeForm" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "formTemplateId" TEXT,

    CONSTRAINT "ChallengeForm_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FormTemplateVersion_templateId_version_key" ON "FormTemplateVersion"("templateId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "ChallengeForm_challengeId_versionId_key" ON "ChallengeForm"("challengeId", "versionId");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionForm_versionId_order_key" ON "QuestionForm"("versionId", "order");

-- AddForeignKey
ALTER TABLE "ChallengeStrategicObjective" ADD CONSTRAINT "ChallengeStrategicObjective_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeStrategicObjective" ADD CONSTRAINT "ChallengeStrategicObjective_strategicObjectiveId_fkey" FOREIGN KEY ("strategicObjectiveId") REFERENCES "StrategicObjective"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormTemplateVersion" ADD CONSTRAINT "FormTemplateVersion_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "FormTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionForm" ADD CONSTRAINT "QuestionForm_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "FormTemplateVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeForm" ADD CONSTRAINT "ChallengeForm_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeForm" ADD CONSTRAINT "ChallengeForm_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "FormTemplateVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeForm" ADD CONSTRAINT "ChallengeForm_formTemplateId_fkey" FOREIGN KEY ("formTemplateId") REFERENCES "FormTemplate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormResponse" ADD CONSTRAINT "FormResponse_challengeFormId_fkey" FOREIGN KEY ("challengeFormId") REFERENCES "ChallengeForm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionResponse" ADD CONSTRAINT "QuestionResponse_formResponseId_fkey" FOREIGN KEY ("formResponseId") REFERENCES "FormResponse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
