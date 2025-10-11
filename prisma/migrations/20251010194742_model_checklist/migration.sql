-- CreateTable
CREATE TABLE "public"."checklist" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "challengeId" TEXT NOT NULL,

    CONSTRAINT "checklist_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."checklist" ADD CONSTRAINT "checklist_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
