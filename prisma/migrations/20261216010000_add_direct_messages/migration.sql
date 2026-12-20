
-- CreateTable
CREATE TABLE "Conversation" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lastMessageAt" TIMESTAMP(3),
    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConversationParticipant" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lastReadAt" TIMESTAMP(3),
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ConversationParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DirectMessage" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "replyToId" TEXT,
    "messageType" TEXT NOT NULL DEFAULT 'TEXT',
    "isEdited" BOOLEAN NOT NULL DEFAULT false,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "DirectMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DirectMessageMedia" (
    "id" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "thumbnailUrl" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "duration" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DirectMessageMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DirectMessageReaction" (
    "id" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reaction" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DirectMessageReaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConversationStreak" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "currentStreak" INTEGER NOT NULL DEFAULT 0,
    "longestStreak" INTEGER NOT NULL DEFAULT 0,
    "lastQualifiedDate" DATE,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ConversationStreak_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConversationStreakDay" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "localDate" DATE NOT NULL,
    "qualifiedMessageCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ConversationStreakDay_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ConversationParticipant_conversationId_userId_key"
ON "ConversationParticipant"("conversationId", "userId");

CREATE INDEX "ConversationParticipant_userId_joinedAt_idx"
ON "ConversationParticipant"("userId", "joinedAt");

CREATE INDEX "DirectMessage_conversationId_createdAt_idx"
ON "DirectMessage"("conversationId", "createdAt");

CREATE INDEX "DirectMessage_senderId_createdAt_idx"
ON "DirectMessage"("senderId", "createdAt");

CREATE INDEX "DirectMessageMedia_messageId_createdAt_idx"
ON "DirectMessageMedia"("messageId", "createdAt");

CREATE UNIQUE INDEX "DirectMessageReaction_messageId_userId_reaction_key"
ON "DirectMessageReaction"("messageId", "userId", "reaction");

CREATE INDEX "DirectMessageReaction_messageId_createdAt_idx"
ON "DirectMessageReaction"("messageId", "createdAt");

CREATE UNIQUE INDEX "ConversationStreak_conversationId_key"
ON "ConversationStreak"("conversationId");

CREATE UNIQUE INDEX "ConversationStreakDay_conversationId_userId_localDate_key"
ON "ConversationStreakDay"("conversationId", "userId", "localDate");

CREATE INDEX "ConversationStreakDay_conversationId_localDate_idx"
ON "ConversationStreakDay"("conversationId", "localDate");

-- AddForeignKey
ALTER TABLE "ConversationParticipant"
ADD CONSTRAINT "ConversationParticipant_conversationId_fkey"
FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ConversationParticipant"
ADD CONSTRAINT "ConversationParticipant_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DirectMessage"
ADD CONSTRAINT "DirectMessage_conversationId_fkey"
FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DirectMessage"
ADD CONSTRAINT "DirectMessage_senderId_fkey"
FOREIGN KEY ("senderId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DirectMessage"
ADD CONSTRAINT "DirectMessage_replyToId_fkey"
FOREIGN KEY ("replyToId") REFERENCES "DirectMessage"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "DirectMessageMedia"
ADD CONSTRAINT "DirectMessageMedia_messageId_fkey"
FOREIGN KEY ("messageId") REFERENCES "DirectMessage"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DirectMessageReaction"
ADD CONSTRAINT "DirectMessageReaction_messageId_fkey"
FOREIGN KEY ("messageId") REFERENCES "DirectMessage"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DirectMessageReaction"
ADD CONSTRAINT "DirectMessageReaction_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ConversationStreak"
ADD CONSTRAINT "ConversationStreak_conversationId_fkey"
FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ConversationStreakDay"
ADD CONSTRAINT "ConversationStreakDay_conversationId_fkey"
FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ConversationStreakDay"
ADD CONSTRAINT "ConversationStreakDay_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
    
