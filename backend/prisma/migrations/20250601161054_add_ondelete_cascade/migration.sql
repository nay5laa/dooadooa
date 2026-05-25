-- DropForeignKey
ALTER TABLE `buydetail` DROP FOREIGN KEY `BuyDetail_buyID_fkey`;

-- DropForeignKey
ALTER TABLE `buydetail` DROP FOREIGN KEY `BuyDetail_productID_fkey`;

-- DropIndex
DROP INDEX `BuyDetail_buyID_fkey` ON `buydetail`;

-- DropIndex
DROP INDEX `BuyDetail_productID_fkey` ON `buydetail`;

-- AddForeignKey
ALTER TABLE `BuyDetail` ADD CONSTRAINT `BuyDetail_buyID_fkey` FOREIGN KEY (`buyID`) REFERENCES `Buy`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BuyDetail` ADD CONSTRAINT `BuyDetail_productID_fkey` FOREIGN KEY (`productID`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
