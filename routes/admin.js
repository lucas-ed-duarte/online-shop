const adminController = require('../controllers/admin')
const isAuth = require('../middleware/is-auth')
const express = require('express')
const router = express.Router()
const { body } = require('express-validator')
const { csrfSync } = require("csrf-sync")
const { csrfSynchronisedProtection } = csrfSync({
    getTokenFromRequest: (req) => {
      return req.body["CSRFToken"]
    }
  })

router.get('/add-product', isAuth, adminController.getAddProduct)

router.post('/add-product', [body('productName')
.isString()
.isLength(2)
.withMessage('Nome inválido')
.trim(), body('productPrice')
.isNumeric()
.withMessage('Preço inválido'), body('productDescription')
.isString()
.isLength(5)
.withMessage('Descrição inválida')
.trim(), body('productImage')
.custom((value, {req}) => {
  if(!req.file) {
    throw new Error('Selecione uma imagem válida.')
  }
  return true
})], isAuth, csrfSynchronisedProtection, adminController.postAddProduct)

router.get('/admin-products', isAuth, adminController.getAdminProducts)

router.get('/admin-product-detail/:id', isAuth, adminController.getProductDetail)

router.post('/delete-product/:id', isAuth, csrfSynchronisedProtection, adminController.postDeleteProduct)

router.get('/edit-product/:id', isAuth, adminController.getEditProduct)

router.post('/edit-product/:id', [body('productName')
.isString()
.isLength(2)
.withMessage('Nome inválido')
.trim(), body('productPrice')
.isNumeric()
.withMessage('Preço inválido'), body('productDescription')
.isString()
.isLength(5)
.withMessage('Descrição inválida')
.trim()], isAuth, csrfSynchronisedProtection, adminController.postEditProduct)

module.exports = router