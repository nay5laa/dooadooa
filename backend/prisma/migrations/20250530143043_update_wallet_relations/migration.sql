/*
  Warnings:

  - You are about to drop the column `walletId` on the `buyer` table. All the data in the column will be lost.
  - You are about to drop the column `walletId` on the `seller` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[sellerId]` on the table `Wallet` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[buyerId]` on the table `Wallet` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE `buyer` DROP FOREIGN KEY `Buyer_walletId_fkey`;

-- DropForeignKey
ALTER TABLE `seller` DROP FOREIGN KEY `Seller_walletId_fkey`;

-- DropIndex
DROP INDEX `Buyer_walletId_key` ON `buyer`;

-- DropIndex
DROP INDEX `Seller_walletId_key` ON `seller`;

-- AlterTable
ALTER TABLE `buyer` DROP COLUMN `walletId`;

-- AlterTable
ALTER TABLE `seller` DROP COLUMN `walletId`;

-- AlterTable
ALTER TABLE `wallet` ADD COLUMN `buyerId` INTEGER NULL,
    ADD COLUMN `sellerId` INTEGER NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Wallet_sellerId_key` ON `Wallet`(`sellerId`);

-- CreateIndex
CREATE UNIQUE INDEX `Wallet_buyerId_key` ON `Wallet`(`buyerId`);

-- AddForeignKey
ALTER TABLE `Wallet` ADD CONSTRAINT `Wallet_sellerId_fkey` FOREIGN KEY (`sellerId`) REFERENCES `Seller`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Wallet` ADD CONSTRAINT `Wallet_buyerId_fkey` FOREIGN KEY (`buyerId`) REFERENCES `Buyer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
