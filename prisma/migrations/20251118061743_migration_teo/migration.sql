/*
  Warnings:

  - You are about to drop the column `userId` on the `CCoupon` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `TCoupon` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "CCoupon" DROP CONSTRAINT "CCoupon_userId_fkey";

-- DropForeignKey
ALTER TABLE "TCoupon" DROP CONSTRAINT "TCoupon_userId_fkey";

-- AlterTable
ALTER TABLE "CCoupon" DROP COLUMN "userId";

-- AlterTable
ALTER TABLE "TCoupon" DROP COLUMN "userId";

-- CreateTable
CREATE TABLE "_UsersOnTCoupons" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_UsersOnTCoupons_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_UsersOnCCoupons" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_UsersOnCCoupons_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_UsersOnTCoupons_B_index" ON "_UsersOnTCoupons"("B");

-- CreateIndex
CREATE INDEX "_UsersOnCCoupons_B_index" ON "_UsersOnCCoupons"("B");

-- AddForeignKey
ALTER TABLE "_UsersOnTCoupons" ADD CONSTRAINT "_UsersOnTCoupons_A_fkey" FOREIGN KEY ("A") REFERENCES "TCoupon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UsersOnTCoupons" ADD CONSTRAINT "_UsersOnTCoupons_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UsersOnCCoupons" ADD CONSTRAINT "_UsersOnCCoupons_A_fkey" FOREIGN KEY ("A") REFERENCES "CCoupon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UsersOnCCoupons" ADD CONSTRAINT "_UsersOnCCoupons_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
