
CREATE TABLE "CommentReaction" (
    "id" TEXT NOT NULL,
    "commentId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reaction" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommentReaction_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "CommentReaction_reaction_check"
      CHECK ("reaction" IN ('LIKE', 'LOVE', 'LAUGH', 'WOW', 'SAD', 'SUPPORT'))
);

CREATE UNIQUE INDEX "CommentReaction_commentId_userId_key"
ON "CommentReaction"("commentId", "userId");

CREATE INDEX "CommentReaction_commentId_idx"
ON "CommentReaction"("commentId");

ALTER TABLE "CommentReaction"
ADD CONSTRAINT "CommentReaction_commentId_fkey"
FOREIGN KEY ("commentId") REFERENCES "Comment"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CommentReaction"
ADD CONSTRAINT "CommentReaction_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
    
