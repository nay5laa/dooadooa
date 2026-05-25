const express = require('express')
const router = express.Router()

const authController = require('../controllers/auth.controller')

// Endpoint untuk login buyer
router.post('/buyer/login', authController.loginBuyer)

// Kalau nanti ada seller login, bisa tambahkan:
router.post('/seller/login', authController.loginSeller)

module.exports = router
