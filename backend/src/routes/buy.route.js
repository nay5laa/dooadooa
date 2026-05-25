const express = require('express')
const router = express.Router()
const { addBuying, getBuyHistory } = require('../controllers/buy.controller')
const { authenticateBuyer } = require('../middlewares/auth.buyer')

router.post("/", authenticateBuyer, addBuying)
router.get('/history', authenticateBuyer, getBuyHistory)
// router.put("/:id", buyController.updateBuying)
// router.delete("/:id", buyController.deleteBuying)
// router.get("/", buyController.getBuy)

module.exports = router
