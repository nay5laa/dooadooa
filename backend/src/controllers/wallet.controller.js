const { PrismaClient } = require(`@prisma/client`);
const prisma = new PrismaClient();

/**
 * Get wallet by ID
 */
exports.getWalletById = async (req, res) => {
    const id = parseInt(req.params.id);

    try {
        const wallet = await prisma.wallet.findUnique({
            where: { id },
            include: {
                buyer: true,
                seller: true
            }
        });

        if (!wallet) {
            return res.status(404).json({
                success: false,
                message: `Wallet not found`
            });
        }

        return res.json({
            success: true,
            data: wallet,
            message: `Wallet loaded`
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Top up saldo ke wallet
 */
exports.topUpWallet = async (req, res) => {
    const id = parseInt(req.params.id);
    const amount = parseInt(req.body.amount);

    if (isNaN(amount) || amount <= 0) {
        return res.status(400).json({
            success: false,
            message: "Jumlah top-up tidak valid"
        });
    }

    try {
        const wallet = await prisma.wallet.findUnique({ where: { id } });

        if (!wallet) {
            return res.status(404).json({
                success: false,
                message: `Wallet not found`
            });
        }

        const updated = await prisma.wallet.update({
            where: { id },
            data: {
                balance: wallet.balance + amount
            }
        });

        return res.json({
            success: true,
            data: updated,
            message: `Wallet successfully topped up`
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * (Optional) Get all wallets
 */
exports.getAllWallets = async (req, res) => {
    try {
        const wallets = await prisma.wallet.findMany({
            include: {
                buyer: true,
                seller: true
            }
        });

        return res.json({
            success: true,
            data: wallets,
            message: `All wallets loaded`
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Get wallet by user ID from JWT
 */
exports.getWalletByUser = async (req, res) => {
    const userId = req.user.id; // dari middleware JWT
    try {
        const wallet = await prisma.wallet.findFirst({
            where: {
                OR: [
                    { buyerId: userId },
                    { sellerId: userId }
                ]
            },
            include: {
                buyer: true,
                seller: true
            }
        });

        if (!wallet) {
            return res.status(404).json({
                success: false,
                message: `Wallet not found for user`
            });
        }

        return res.json({
            success: true,
            data: wallet,
            message: `Wallet for user loaded`
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
