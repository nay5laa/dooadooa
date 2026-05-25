const { PrismaClient } = require(`@prisma/client`)
const prisma = new PrismaClient();
const upload = require(`./upload-picture`).single(`picture`)
const path = require(`path`)
const fs = require(`fs`)
const { log } = require("console")

exports.getAllProduct = async (request, response) => {
    let products = await prisma.product.findMany()
    return response.json({
        success: true,
        data: products,
        message: `All products have been loaded.`
    })
}

exports.findProduct = async (request, response) => {
    let keyword = request.body.keyword
    let products = await prisma.product.findMany({
        where: {
            [Op.or]: [
                { name: { [Op.substring]: keyword } },
                { description: { [Op.substring]: keyword } },
                { category: { [Op.substring]: keyword } }
            ]
        }
    })
    return response.json({
        success: true,
        data: products,
        message: `All product have been loaded.`
    })
}

exports.addProduct = async (request, response) => {
    try {
        if (!request.file) {
            return response.json({ message: `Nothing to upload.` });
        }

        const newProduct = {
            data: {
                name: request.body.name,
                description: request.body.description,
                price: parseInt(request.body.price, 10),
                stock: parseInt(request.body.stock, 10),
                category: request.body.category,
                picture: request.file.filename,
                sellerID: parseInt(request.body.sellerID, 10)
            },
        }

        const result = await prisma.product.create(newProduct)
        return response.json({
            success: true,
            data: result,
            message: `New product has been added.`
        });

    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
}

exports.updateProduct = async (request, response) => {
    try {
        const id = parseInt(request.params.id, 10)

        // Cek apakah ada file gambar baru
        let pictureFilename = null
        if (request.file) {
            // Cari produk lama
            const existingProduct = await prisma.product.findUnique({ where: { id } })

            if (!existingProduct) {
                return response.status(404).json({
                    success: false,
                    message: 'Produk tidak ditemukan'
                })
            }

            // Hapus gambar lama jika ada
            const oldPicturePath = path.join(__dirname, '../picture', existingProduct.picture)
            if (fs.existsSync(oldPicturePath)) {
                fs.unlinkSync(oldPicturePath)
            }

            pictureFilename = request.file.filename
        }

        const updated = await prisma.product.update({
            where: { id },
            data: {
                name: request.body.name,
                description: request.body.description,
                price: parseFloat(request.body.price),
                stock: parseInt(request.body.stock, 10),
                category: request.body.category,
                seller: request.body.seller,
                ...(pictureFilename && { picture: pictureFilename })
            }
        })

        return response.json({
            success: true,
            message: `Produk berhasil diperbarui.`,
            data: updated
        })

    } catch (error) {
        console.error(error)
        return response.status(500).json({
            success: false,
            message: error.message
        })
    }
}

exports.deleteProduct = async (request, response) => {
    const id = parseInt(request.params.id, 10)
    const product = await prisma.product.findFirst({ where: { id: id } })
    const oldPictureProduct = product.picture
    const pathPicture = path.join(__dirname, `../picture`, oldPictureProduct)
    if (fs.existsSync(pathPicture)) {
        fs.unlink(pathPicture, error => console.log(error))
    }
    prisma.product.delete({ where: { id: id } })
        .then(result => {
            return response.json({
                success: true,
                message: `Data product has been deleted`
            })
        })
        .catch(error => {
            return response.json({
                success: false,
                message: error.message
            })
        })
}

exports.getProductById = async (request, response) => {
    try {
        const id = parseInt(request.params.id, 10);

        const product = await prisma.product.findUnique({
            where: { id }
        });

        if (!product) {
            return response.status(404).json({
                success: false,
                message: `Product with ID ${id} not found.`
            });
        }

        return response.json({
            success: true,
            data: product,
            message: `Product with ID ${id} has been loaded.`
        });
    } catch (error) {
        console.error(error);
        return response.status(500).json({
            success: false,
            message: error.message
        });
    }
}
