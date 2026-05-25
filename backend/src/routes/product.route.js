const express = require(`express`)
const app = express()
const multer = require(`multer`)
const upload = multer({ dest: `./picture` }) 
app.use(express.json())
const productController = require(`../controllers/product.controller`)

app.get("/get", productController.getAllProduct)
app.post("/find", productController.findProduct)
app.post("/", [upload.single(`picture`)], productController.addProduct)
app.put("/:id", upload.single('picture'), productController.updateProduct)
app.delete("/delete/:id", productController.deleteProduct)
app.get("/getbyid/:id", productController.getProductById)

module.exports = app