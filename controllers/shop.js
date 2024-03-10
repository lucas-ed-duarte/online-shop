const path = require('path')
const Product = require('../models/product')
const Order = require('../models/order')
const PDFDocument = require('pdfkit')

exports.getIndex = (req, res) => {
    const user = req.user
    const page = +req.query.page || 1;
    const ITEMS_PER_PAGE = 1
    let totalItems;

    Product.find()
    .countDocuments()
    .then(numProducts => {
      totalItems = numProducts;
      return Product.find()
        .skip((page - 1) * ITEMS_PER_PAGE)
        .limit(ITEMS_PER_PAGE);
    })
    .then(products => {
        if(user) {
            return user.getCart()
            .then(cart => {
                res.render(path.join(__dirname, '..', 'views', 'shop', 'index'), {
                    products: products, 
                    pageTitle: 'Online Shop', 
                    activePage: 'index', 
                    cart: cart,
                    currentPage: page,
                    hasNextPage: ITEMS_PER_PAGE * page < totalItems,
                    hasPreviousPage: page > 1,
                    nextPage: page + 1,
                    previousPage: page - 1                    
                })
            })
        }
        res.render(path.join(__dirname, '..', 'views', 'shop', 'index'), {
            products: products, 
            pageTitle: 'Online Shop', 
            activePage: 'index', 
            currentPage: page,
            hasNextPage: ITEMS_PER_PAGE * page < totalItems,
            hasPreviousPage: page > 1,
            nextPage: page + 1,
            previousPage: page - 1      
            
        })
    })
    .catch(err => {
        next(new Error(err))
    })
}

exports.getProductDetail = (req, res) => {
    const productId = req.params.id
    const user = req.user

    Product.findById(productId)
    .then(product => {
        if(user) {
            return user.getCart()
            .then(cart => {
                res.render(path.join(__dirname, '..', 'views', 'shop', 'product-detail'), {
                    product: product, 
                    pageTitle: product.name, 
                    activePage: 'index', 
                    cart: cart  
                })
            })
        }
        res.render(path.join(__dirname, '..', 'views', 'shop', 'product-detail'), {
            product: product, 
            pageTitle: product.name, 
            activePage: 'index'
        })
    })
    .catch(err => {
        next(new Error(err))
    })
}

exports.getCart = (req, res) => {
    const user = req.user

    user.getCart()
    .then(cart => {
        res.render(path.join(__dirname, '..', 'views', 'shop', 'cart'), {
            pageTitle: 'Carrinho', 
            activePage: 'cart', 
            cart: cart
        })
    })
    .catch(err => {
        next(new Error(err))
    })
}

exports.postCart = (req, res) => {
    const productId = req.body.productId
    const user = req.user

    Product.findById(productId)
    .then(product => {
        return user.addToCart(product)
    })
    .then(() => {
        res.redirect('/')
    })
    .catch(err => {
        console.log(err)
        next(new Error(err))
    })
}

exports.postDeleteCartProduct = (req, res) => {
    const productId = req.params.id
    const user = req.user

   user.deleteCartItem(productId)
   .then(() => {
    res.redirect('/cart')
   })
   .catch(err => {
    next(new Error(err))
    })
}

exports.getOrders = (req, res) => {
    const user = req.user

    Order.find({'user.userId': user._id})
    .then(orders => {
        user.getCart()
        .then(cart => {
            res.render(path.join(__dirname, '..', 'views', 'shop', 'orders'), {
                pageTitle: 'Pedidos', 
                activePage: 'orders', 
                cart: cart, 
                orders: orders
            })
        })
    })
    .catch(err => {
        next(new Error(err))
    })
}

exports.postOrders = (req, res) => {
    const user = req.user
    
    user.getCart()
    .then(cart => {
        const products = cart.items.map(item => {
            return {productData: {...item.productId}, quantity: item.quantity}
        })
        const order = new Order({
            user: {
                email: user.email,
                userId: user._id
            },
            products: products,
            totalValue: cart.totalPrice
        })

        return order.save()
    })
    .then(() => {
        return user.clearCart()
    })
    .then(() => {
        res.redirect('/orders')
    })
    .catch(err => {
        next(new Error(err))
    })
}

exports.getInvoice = (req, res, next) => {
    const orderId = req.params.orderId
    Order.findById(orderId)
      .then(order => {
        if (!order) {
          return next(new Error('No order found.'))
        }
        if (order.user.userId.toString() !== req.user._id.toString()) {
          return next(new Error('Unauthorized'))
        }
        const invoiceName = 'invoice-' + orderId + '.pdf'
        const pdfDoc = new PDFDocument()

        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader(
          'Content-Disposition',
          'inline filename="' + invoiceName + '"'
        )
        pdfDoc.pipe(res)
  
        pdfDoc.fontSize(26).text('Nota fiscal', {
          underline: true
        })
        pdfDoc.text('-----------------------')
        order.products.forEach(prod => {
          pdfDoc
            .fontSize(14)
            .text(
              prod.productData.name +
                ' - ' +
                prod.quantity +
                ' x ' +
                '$' +
                prod.productData.price
            )
        })
        pdfDoc.text('---')
        pdfDoc.fontSize(20).text('Valor total: R$' + order.totalValue)
        pdfDoc.end()
      })
      .catch(err => next(err))
  }