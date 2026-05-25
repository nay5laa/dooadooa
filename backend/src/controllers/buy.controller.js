const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.addBuying = async (req, res) => {
  try {
    const buyerID = req.buyer.id; // Ambil dari token, bukan dari body!
    const { sellerID, date_of_buy, status, details_of_buy } = req.body;

    // Hitung total harga berdasarkan productID dan qty
    let totalAmount = 0;

    for (const item of details_of_buy) {
      const product = await prisma.product.findUnique({ where: { id: item.productID } });
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product with ID ${item.productID} not found`,
        });
      }

      if (product.stock < item.qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`,
        });
      }

      totalAmount += product.price * item.qty;
    }

    // Ambil saldo buyer
    const buyerWallet = await prisma.wallet.findUnique({ where: { buyerId: buyerID } });
    if (!buyerWallet || buyerWallet.balance < totalAmount) {
      return res.status(400).json({ success: false, message: 'Insufficient balance' });
    }

    // Ambil atau buat wallet seller
    let sellerWallet = await prisma.wallet.findUnique({ where: { sellerId: sellerID } });
    if (!sellerWallet) {
      sellerWallet = await prisma.wallet.create({
        data: {
          sellerId: sellerID,
          balance: 0,
        },
      });
    }

    // Buat record pembelian utama
    const newBuy = await prisma.buy.create({
      data: {
        buyerID,
        sellerID,
        date: new Date(date_of_buy),
        status,
      },
    });

    // Simpan detail pembelian dan kurangi stok
    for (const item of details_of_buy) {
      await prisma.buyDetail.create({
        data: {
          buyID: newBuy.id,
          productID: item.productID,
          quantity: item.qty,
        },
      });

      await prisma.product.update({
        where: { id: item.productID },
        data: {
          stock: {
            decrement: item.qty,
          },
        },
      });
    }

    // Update wallet
    await prisma.wallet.update({
      where: { buyerId: buyerID },
      data: { balance: { decrement: totalAmount } },
    });

    await prisma.wallet.update({
      where: { sellerId: sellerID },
      data: { balance: { increment: totalAmount } },
    });

    return res.json({
      success: true,
      message: 'Product has been purchased successfully',
      data: newBuy,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getBuyHistory = async (req, res) => {
  try {
    const buyerID = req.buyer.id;

    const history = await prisma.buy.findMany({
      where: { buyerID },
      include: {
        seller: {
          select: { id: true, name: true }
        },
        buyDetail: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                picture: true,
              },
            },
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    return res.json({
      success: true,
      message: 'Buyer purchase history retrieved successfully',
      data: history,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

