ALTER TABLE "Conversation"
ADD COLUMN "requestStatus" TEXT NOT NULL DEFAULT 'ACCEPTED',
ADD COLUMN "requesterId" TEXT;

CREATE INDEX "Conversation_requestStatus_requesterId_idx"
ON "Conversation"("requestStatus", "requesterId");
