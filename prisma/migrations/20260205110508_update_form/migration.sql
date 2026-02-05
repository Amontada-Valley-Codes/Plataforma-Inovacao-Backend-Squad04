-- DropForeignKey
ALTER TABLE "ChallengeForm" DROP CONSTRAINT "ChallengeForm_formTemplateId_fkey";

-- DropForeignKey
ALTER TABLE "ChallengeForm" DROP CONSTRAINT "ChallengeForm_versionId_fkey";

-- DropForeignKey
ALTER TABLE "QuestionResponse" DROP CONSTRAINT "QuestionResponse_questionId_fkey";

-- AddForeignKey
ALTER TABLE "ChallengeForm" ADD CONSTRAINT "ChallengeForm_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "FormTemplateVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeForm" ADD CONSTRAINT "ChallengeForm_formTemplateId_fkey" FOREIGN KEY ("formTemplateId") REFERENCES "FormTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionResponse" ADD CONSTRAINT "QuestionResponse_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "QuestionForm"("id") ON DELETE CASCADE ON UPDATE CASCADE;
