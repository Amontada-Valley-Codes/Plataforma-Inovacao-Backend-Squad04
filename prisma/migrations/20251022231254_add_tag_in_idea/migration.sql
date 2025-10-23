-- CreateEnum
CREATE TYPE "public"."TagCategory" AS ENUM ('THEME', 'TECHNOLOGY', 'MARKET', 'IMPACT', 'STAGE', 'TREND');

-- CreateTable
CREATE TABLE "public"."Tag" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" "public"."TagCategory" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."IdeaTag" (
    "ideiaId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    CONSTRAINT "IdeaTag_pkey" PRIMARY KEY ("ideiaId","tagId")
);

-- AddForeignKey
ALTER TABLE "public"."IdeaTag" ADD CONSTRAINT "IdeaTag_ideiaId_fkey" FOREIGN KEY ("ideiaId") REFERENCES "public"."Ideia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."IdeaTag" ADD CONSTRAINT "IdeaTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "public"."Tag"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
