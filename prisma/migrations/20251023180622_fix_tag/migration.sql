/*
  Warnings:

  - You are about to drop the column `category` on the `Tag` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Tag` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Tag` table. All the data in the column will be lost.
  - You are about to drop the `IdeaTag` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `challengeId` to the `Tag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tag` to the `Tag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Tag` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."IdeaTag" DROP CONSTRAINT "IdeaTag_ideiaId_fkey";

-- DropForeignKey
ALTER TABLE "public"."IdeaTag" DROP CONSTRAINT "IdeaTag_tagId_fkey";

-- AlterTable
ALTER TABLE "public"."Tag" DROP COLUMN "category",
DROP COLUMN "description",
DROP COLUMN "name",
ADD COLUMN     "challengeId" TEXT NOT NULL,
ADD COLUMN     "tag" TEXT NOT NULL,
ADD COLUMN     "userId" TEXT NOT NULL;

-- DropTable
DROP TABLE "public"."IdeaTag";

-- DropEnum
DROP TYPE "public"."TagCategory";

-- AddForeignKey
ALTER TABLE "public"."Tag" ADD CONSTRAINT "Tag_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "public"."Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Tag" ADD CONSTRAINT "Tag_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
