
CREATE TYPE "PostCommentMediaType" AS ENUM (
  'IMAGE',
  'GIF',
  'STICKER',
  'VIDEO'
);

CREATE TYPE "PostCommentReactionType" AS ENUM (
  'LIKE',
  'LOVE',
  'LAUGH',
  'WOW',
  'SAD',
  'SUPPORT'
);

CREATE TABLE "PostCommentMedia" (
  "id" TEXT NOT NULL,
  "commentId" TEXT NOT NULL,
  "type" "PostCommentMediaType" NOT NULL,
  "url" TEXT NOT NULL,
  "altText" TEXT,
  "width" INTEGER,
  "height" INTEGER,
  "duration" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "PostCommentMedia_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PostCommentMention" (
  "id" TEXT NOT NULL,
  "commentId" TEXT NOT NULL,
  "mentionedUserId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "PostCommentMention_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PostCommentReaction" (
  "id" TEXT NOT NULL,
  "commentId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "reaction" "PostCommentReactionType" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "PostCommentReaction_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PostCommentMention_commentId_mentionedUserId_key"
ON "PostCommentMention"("commentId", "mentionedUserId");

CREATE INDEX "PostCommentMention_mentionedUserId_createdAt_idx"
ON "PostCommentMention"("mentionedUserId", "createdAt");

CREATE INDEX "PostCommentMedia_commentId_createdAt_idx"
ON "PostCommentMedia"("commentId", "createdAt");

CREATE UNIQUE INDEX "PostCommentReaction_commentId_userId_key"
ON "PostCommentReaction"("commentId", "userId");

CREATE INDEX "PostCommentReaction_userId_createdAt_idx"
ON "PostCommentReaction"("userId", "createdAt");

ALTER TABLE "PostCommentMedia"
ADD CONSTRAINT "PostCommentMedia_commentId_fkey"
FOREIGN KEY ("commentId")
REFERENCES "PostComment"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PostCommentMention"
ADD CONSTRAINT "PostCommentMention_commentId_fkey"
FOREIGN KEY ("commentId")
REFERENCES "PostComment"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PostCommentMention"
ADD CONSTRAINT "PostCommentMention_mentionedUserId_fkey"
FOREIGN KEY ("mentionedUserId")
REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PostCommentReaction"
ADD CONSTRAINT "PostCommentReaction_commentId_fkey"
FOREIGN KEY ("commentId")
REFERENCES "PostComment"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PostCommentReaction"
ADD CONSTRAINT "PostCommentReaction_userId_fkey"
FOREIGN KEY ("userId")
REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
    
