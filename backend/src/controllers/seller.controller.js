const { PrismaClient } = require(`@prisma/client`)
const prisma = new PrismaClient()
const path = require(`path`)
const fs = require(`fs`)
const md5 = require(`md5`)

exports.getAllSeller = async (req, res) => {
    try {
        const sellers = await prisma.seller.findMany()
        return res.json({
            success: true,
            data: sellers,
            message: "All seller have been loaded."
        })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

exports.findSeller = async (req, res) => {
    const keyword = req.body.keyword
    try {
        const sellers = await prisma.seller.findMany({
            where: {
                OR: [
                    { name: { contains: keyword } },
                    { username: { contains: keyword } },
                    { address: { contains: keyword } }
                ]
            }
        })
        return res.json({
            success: true,
            data: sellers,
            message: "Filtered sellers loaded."
        })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

exports.addSeller = async (req, res) => {
    try {
        if (!req.file) return res.json({ success: false, message: `Nothing to upload.` })

        const { name, username, password, email, contact, address } = req.body

        // Cek bentrok per field
        const [checkUsername, checkEmail, checkContact] = await Promise.all([
            prisma.seller.findUnique({ where: { username } }),
            prisma.seller.findUnique({ where: { email } }),
            prisma.seller.findUnique({ where: { contact } })
        ])

        if (checkUsername) return res.json({ success: false, message: "Username sudah digunakan." })
        if (checkEmail) return res.json({ success: false, message: "Email sudah digunakan." })
        if (checkContact) return res.json({ success: false, message: "Contact sudah digunakan." })

        // Buat seller baru
        const newSeller = await prisma.seller.create({
            data: {
                name,
                username,
                password: md5(password),
                email,
                contact,
                address,
                picture: req.file.filename,
                wallet: {
                    create: {
                        balance: 0
                    }
                }
            },
            include: {
                wallet: true
            }
        })

        return res.json({
            success: true,
            data: newSeller,
            message: "New seller and wallet have been created."
        })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}


exports.updateSeller = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10)
        if (isNaN(id)) return res.json({ success: false, message: "Invalid ID" })

        const { name, username, password, email, contact, address } = req.body

        // Cek bentrok field unik selain dari dirinya sendiri
        const [checkUsername, checkEmail, checkContact] = await Promise.all([
            prisma.seller.findFirst({ where: { username, NOT: { id } } }),
            prisma.seller.findFirst({ where: { email, NOT: { id } } }),
            prisma.seller.findFirst({ where: { contact, NOT: { id } } })
        ])

        if (checkUsername) return res.json({ success: false, message: "Username sudah digunakan oleh seller lain." })
        if (checkEmail) return res.json({ success: false, message: "Email sudah digunakan oleh seller lain." })
        if (checkContact) return res.json({ success: false, message: "Contact sudah digunakan oleh seller lain." })

        let updateData = {
            name,
            username,
            password: md5(password),
            email,
            contact,
            address
        }

        if (req.file) {
            const oldSeller = await prisma.seller.findUnique({ where: { id } })
            if (oldSeller?.picture) {
                const oldPath = path.join(__dirname, `../picture`, oldSeller.picture)
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath)
            }
            updateData.picture = req.file.filename
        }

        await prisma.seller.update({
            where: { id },
            data: updateData
        })

        return res.json({
            success: true,
            message: "Data seller has been updated."
        })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

exports.deleteSeller = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10)
        if (isNaN(id)) return res.json({ success: false, message: "Invalid ID" })

        const seller = await prisma.seller.findUnique({ where: { id } })
        if (!seller) return res.json({ success: false, message: "Seller not found" })

        if (seller.picture) {
            const filePath = path.join(__dirname, `../picture`, seller.picture)
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
        }

        await prisma.seller.delete({ where: { id } })

        return res.json({
            success: true,
            message: "Data seller has been deleted."
        })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}
