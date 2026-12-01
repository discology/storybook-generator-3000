-- CreateTable
CREATE TABLE "ChapterLink" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "chapterId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "passphrase" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "opened" INTEGER NOT NULL DEFAULT 0,
    "lastOpenedAt" DATETIME,
    "turnedOffAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChapterLink_chapterId_fkey" FOREIGN KEY ("chapterId") REFERENCES "Chapter" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ChapterLink_code_key" ON "ChapterLink"("code");

-- CreateIndex
CREATE INDEX "ChapterLink_chapterId_idx" ON "ChapterLink"("chapterId");
