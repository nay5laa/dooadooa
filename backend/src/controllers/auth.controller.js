const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const md5 = require('md5')
const jwt = require('jsonwebtoken')

// Load from .env jika pakai dotenv
const JWT_SECRET = process.env.JWT_SECRET || 'rahasia_super_aman'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d'

exports.loginSeller = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.',
      })
    }

    const seller = await prisma.seller.findFirst({
      where: {
        email: email,
        password: md5(password),
      },
    })

    if (!seller) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      })
    }

    const token = jwt.sign(
      {
        id: seller.id,
        email: seller.email,
        role: 'seller',
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    )

    return res.status(200).json({
      success: true,
      message: 'Login berhasil!',
      token,
      data: {
        id: seller.id,
        name: seller.name,
        username: seller.username,
        email: seller.email,
        contact: seller.contact,
        address: seller.address,
        picture: seller.picture,
      },
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}


exports.loginBuyer = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.',
      })
    }

    const buyer = await prisma.buyer.findFirst({
      where: {
        email: email,
        password: md5(password),
      },
    })

    if (!buyer) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      })
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: buyer.id,
        email: buyer.email,
        role: 'buyer', // bisa digunakan nanti untuk auth
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    )

    return res.status(200).json({
      success: true,
      message: 'Login berhasil!',
      token, // <- token dikirim di response
      data: {
        id: buyer.id,
        name: buyer.name,
        username: buyer.username,
        email: buyer.email,
        contact: buyer.contact,
        address: buyer.address,
        picture: buyer.picture,
      },
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}
