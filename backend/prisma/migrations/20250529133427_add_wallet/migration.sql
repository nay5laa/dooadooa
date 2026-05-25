/*
  Warnings:

  - A unique constraint covering the columns `[walletId]` on the table `Buyer` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[walletId]` on the table `Seller` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `buyer` ADD COLUMN `walletId` INTEGER NULL;

-- AlterTable
ALTER TABLE `seller` ADD COLUMN `walletId` INTEGER NULL;

-- CreateTable
CREATE TABLE `Wallet` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `balance` INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Buyer_walletId_key` ON `Buyer`(`walletId`);

-- CreateIndex
CREATE UNIQUE INDEX `Seller_walletId_key` ON `Seller`(`walletId`);

-- AddForeignKey
ALTER TABLE `Seller` ADD CONSTRAINT `Seller_walletId_fkey` FOREIGN KEY (`walletId`) REFERENCES `Wallet`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Buyer` ADD CONSTRAINT `Buyer_walletId_fkey` FOREIGN KEY (`walletId`) REFERENCES `Wallet`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
