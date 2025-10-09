-- CreateTable
CREATE TABLE "public"."Comment_ideia" (
    "id" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "ideiaId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Comment_ideia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Comment_ideia_userId_ideiaId_key" ON "public"."Comment_ideia"("userId", "ideiaId");

-- AddForeignKey
ALTER TABLE "public"."Comment_ideia" ADD CONSTRAINT "Comment_ideia_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "public"."Ideia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Comment_ideia" ADD CONSTRAINT "Comment_ideia_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
