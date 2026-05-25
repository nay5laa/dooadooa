const express = require(`express`)
const app = express()
const PORT = 8000
const cors = require(`cors`)
app.use(cors())

const buyerRoute = require(`./routes/buyer.route`)
const sellerRoute = require(`./routes/seller.route`)
const productRoute = require(`./routes/product.route`)
const buyRoute = require(`./routes/buy.route`)
const authRoutes = require('./routes/auth.route')
const walletRoutes = require('./routes/wallet.route')

app.use(express.json())
app.use('/auth', authRoutes)
app.use(`/buyer`, buyerRoute)
app.use('/picture', express.static('picture'))
app.use(`/seller`, sellerRoute)
app.use(`/product`, productRoute)
app.use(`/buy`, buyRoute)
app.use(`/wallet`, walletRoutes)
// app.use(`/auth`, auth)

app.listen(PORT, () => {
    console.log(`Server runs on port ${PORT}`)
})