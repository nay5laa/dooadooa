const { PrismaClient } = require(`@prisma/client`);
const prisma = new PrismaClient();
const path = require(`path`);
const fs = require(`fs`);
const md5 = require(`md5`);

exports.getAllBuyer = async (request, response) => {
    let buyer = await prisma.buyer.findMany();
    return response.json({
        success: true,
        data: buyer,
        message: `All buyer have been loaded.`
    });
};

exports.findBuyer = async (request, response) => {
    let keyword = request.body.keyword;

    let buyers = await prisma.buyer.findMany({
        where: {
            OR: [
                { name: { contains: keyword } },
                { username: { contains: keyword } },
                { address: { contains: keyword } }
            ]
        }
    });

    return response.json({
        success: true,
        data: buyers,
        message: `All buyer have been loaded.`
    });
};

exports.addBuyer = async (request, response) => {
    try {
        if (!request.file) {
            return response.json({ success: false, message: `Nothing to upload.` });
        }

        const { email, username, contact } = request.body;

        // Cek email
        const emailExists = await prisma.buyer.findUnique({ where: { email } });
        if (emailExists) {
            return response.json({ success: false, message: `Email sudah digunakan.` });
        }

        // Cek username
        const usernameExists = await prisma.buyer.findUnique({ where: { username } });
        if (usernameExists) {
            return response.json({ success: false, message: `Username sudah digunakan.` });
        }

        // Cek contact
        const contactExists = await prisma.buyer.findUnique({ where: { contact } });
        if (contactExists) {
            return response.json({ success: false, message: `Nomor kontak sudah digunakan.` });
        }

        // Buat wallet terlebih dahulu
        const newWallet = await prisma.wallet.create({
            data: {
                balance: 0 // saldo awal
            }
        });

        // Buat buyer dan hubungkan dengan wallet
        const newBuyer = {
            name: request.body.name,
            username,
            password: md5(request.body.password),
            email,
            contact,
            address: request.body.address,
            picture: request.file.filename,
            wallet: {
                connect: { id: newWallet.id }
            }
        };

        const result = await prisma.buyer.create({
            data: newBuyer,
            include: { wallet: true }
        });

        return response.json({
            success: true,
            data: result,
            message: `New buyer has been added with wallet.`
        });
    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
};


exports.updateBuyer = async (request, response) => {
    try {
        const id = parseInt(request.params.id, 10);
        const { email, username, contact } = request.body;

        // Cek email
        const emailExists = await prisma.buyer.findUnique({ where: { email } });
        if (emailExists && emailExists.id !== id) {
            return response.json({
                success: false,
                message: `Email sudah digunakan oleh buyer lain.`
            });
        }

        // Cek username
        const usernameExists = await prisma.buyer.findUnique({ where: { username } });
        if (usernameExists && usernameExists.id !== id) {
            return response.json({
                success: false,
                message: `Username sudah digunakan oleh buyer lain.`
            });
        }

        // Cek contact
        const contactExists = await prisma.buyer.findUnique({ where: { contact } });
        if (contactExists && contactExists.id !== id) {
            return response.json({
                success: false,
                message: `Nomor kontak sudah digunakan oleh buyer lain.`
            });
        }

        let updateData = {
            name: request.body.name,
            username,
            password: md5(request.body.password),
            email,
            contact,
            address: request.body.address
        };

        if (request.file) {
            const selectedBuyer = await prisma.buyer.findUnique({ where: { id } });
            if (selectedBuyer && selectedBuyer.picture) {
                const oldPath = path.join(__dirname, `../picture`, selectedBuyer.picture);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }

            updateData.picture = request.file.filename;
        }

        await prisma.buyer.update({
            where: { id },
            data: updateData
        });

        return response.json({
            success: true,
            message: `Data buyer has been updated.`
        });
    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
};

exports.deleteBuyer = async (request, response) => {
    try {
        const id = parseInt(request.params.id, 10);
        const buyer = await prisma.buyer.findUnique({ where: { id } });

        if (buyer && buyer.picture) {
            const filePath = path.join(__dirname, `../picture`, buyer.picture);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        await prisma.buyer.delete({ where: { id } });

        return response.json({
            success: true,
            message: `Data buyer has been deleted`
        });
    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
};
