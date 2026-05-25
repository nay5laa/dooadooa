const express = require(`express`)
const app = express()
const multer = require(`multer`)
const upload = multer({ dest: `./picture` }) 
app.use(express.json())
const sellerController = require(`../controllers/seller.controller`)

app.get("/", sellerController.getAllSeller)
app.post("/find", sellerController.findSeller)
app.post("/", [upload.single(`picture`)], sellerController.addSeller)
// app.post("/login", sellerController.loginSeller)
app.put("/:id", upload.single('picture') ,sellerController.updateSeller)
app.delete("/:id", sellerController.deleteSeller)

module.exports = app