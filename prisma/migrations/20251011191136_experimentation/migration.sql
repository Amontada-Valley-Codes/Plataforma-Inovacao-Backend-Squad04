-- DropForeignKey
ALTER TABLE "public"."Challenge" DROP CONSTRAINT "Challenge_enterpriseId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Challenge" DROP CONSTRAINT "Challenge_usersId_fkey";

-- DropForeignKey
ALTER TABLE "public"."checklist" DROP CONSTRAINT "checklist_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."checklist" DROP CONSTRAINT "checklist_usersId_fkey";

-- CreateTable
CREATE TABLE "public"."experimentation" (
    "id" TEXT NOT NULL,
    "objective" TEXT NOT NULL,
    "minDelivery" TEXT NOT NULL,
    "deadline" TEXT NOT NULL,
    "testEnvironment" TEXT NOT NULL,
    "maturityLevel" INTEGER NOT NULL,
    "KPIs" JSONB NOT NULL,
    "challengeId" TEXT NOT NULL,

    CONSTRAINT "experimentation_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."experimentation" ADD CONSTRAINT "experimentation_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Challenge" ADD CONSTRAINT "Challenge_enterpriseId_fkey" FOREIGN KEY ("enterpriseId") REFERENCES "public"."Enterprise"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Challenge" ADD CONSTRAINT "Challenge_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."checklist" ADD CONSTRAINT "checklist_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."checklist" ADD CONSTRAINT "checklist_usersId_fkey" FOREIGN KEY ("usersId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
