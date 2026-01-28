/*
  Warnings:

  - You are about to drop the column `assignedUserId` on the `Ticket` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Ticket" DROP CONSTRAINT "Ticket_assignedUserId_fkey";

-- AlterTable
ALTER TABLE "Ticket" DROP COLUMN "assignedUserId",
ADD COLUMN     "assigneeUserId" TEXT;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_assigneeUserId_fkey" FOREIGN KEY ("assigneeUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
