const express = require("express");
const router = express.Router();
const app = express();
const multer = require("multer");
const upload = multer({ dest: "./picture" });

app.use(express.json());

const walletController = require("../controllers/wallet.controller");
// const { authenticateJWT } = require("../middlewares/");

app.get("/", walletController.getAllWallets);            
app.get("/:id", walletController.getWalletById);          
app.post("/topup/:id", walletController.topUpWallet);     
app.get("/user", walletController.getWalletByUser);

module.exports = app;
