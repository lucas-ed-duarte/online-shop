const shopController = require('../controllers/shop')
const isAuth = require('../middleware/is-auth')
const express = require('express')
const router = express.Router()
const { csrfSync } = require("csrf-sync")
const { csrfSynchronisedProtection } = csrfSync({
    getTokenFromRequest: (req) => {
      return req.body["CSRFToken"]
    }
  })

router.get('/', shopController.getIndex)

router.get('/product-detail/:id', shopController.getProductDetail)

router.get('/cart', isAuth, shopController.getCart)

router.post('/cart', isAuth, csrfSynchronisedProtection, shopController.postCart)

router.post('/delete-cart-product/:id', isAuth, csrfSynchronisedProtection, shopController.postDeleteCartProduct)

router.get('/orders', isAuth, shopController.getOrders)

router.post('/orders', isAuth, csrfSynchronisedProtection, shopController.postOrders)

router.get('/orders/:orderId', isAuth, shopController.getInvoice)

module.exports = router