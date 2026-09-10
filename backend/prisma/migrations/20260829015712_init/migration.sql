-- CreateTable
CREATE TABLE "User" (
    "ide" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "plan" TEXT NOT NULL DEFAULT 'free',
    "creadAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("ide")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
