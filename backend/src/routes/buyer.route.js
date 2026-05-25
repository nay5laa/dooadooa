const express = require(`express`)
const app = express()
const multer = require(`multer`)
const upload = multer({ dest: `./picture` }) 
app.use(express.json())
const buyerController = require(`../controllers/buyer.controller`)
// const { authorize } = require(`../controllers/auth.controller`)

app.get("/", buyerController.getAllBuyer)
app.post("/find", buyerController.findBuyer)
app.post("/", [upload.single(`picture`)], buyerController.addBuyer)
// app.post("/login", buyerController.loginbuyer)
app.put("/:id", upload.single('picture'), buyerController.updateBuyer)
app.delete("/:id", buyerController.deleteBuyer)

module.exports = app