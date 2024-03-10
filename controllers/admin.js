const path = require('path')
const fs = require('fs')
const Product = require('../models/product')
const user = require('../models/user')
const { validationResult } = require('express-validator')
const { MongoDBCollectionNamespace, ObjectId } = require('mongodb')



exports.getAddProduct = (req, res) => {
    const user = req.user

    user.getCart()
    .then(cart => {
        res.render(path.join(__dirname, '..', 'views', 'admin', 'add-product'), {
            pageTitle: 'Adicionar produto', 
            activePage: 'add-product', 
            cart: cart,
            errorMessage: null,
            errorPath: null,
            userInput: {
                name: '',
                url: '',
                price: '',
                description: ''
        }
        })
    })
    .catch(err => {
        next(new Error(err))
    })
}

exports.postAddProduct = (req, res) => {
    const name = req.body.productName
    const image = req.file
    console.log(image)
    const price = req.body.productPrice
    const description = req.body.productDescription
    const result = validationResult(req)
    const user = req.user
    
    if(!result.isEmpty()) {
        const errorMessage = result.array()[0].msg
        const errorPath = result.array()[0].path

        return user.getCart()
        .then(cart => {
            res.status(422).render(path.join(__dirname, '..', 'views', 'admin', 'add-product'), {
            pageTitle: 'Adicionar produto', 
            activePage: 'add-product', 
            cart: cart,
            errorMessage: errorMessage,
            errorPath: errorPath,
            userInput: {
                name: name,
                price: price,
                description: description
            }
            })
        })
        .catch(err => {
            next(new Error(err))
        })
    }

    const url = image.path
    const product = new Product({
        name: name, 
        url: url, 
        price: price, 
        description: description, 
        userId: req.user._id
    })

    product.save()
    .then(() => {
        res.redirect('/admin/admin-products')
    })
    .catch(err => {
        next(new Error(err))
    })
}

exports.getAdminProducts = (req, res, next) => {
    const user = req.user
    const page = +req.query.page || 1;
    const ITEMS_PER_PAGE = 1
    let totalItems;

    Product.find({userId: user._id})
    .countDocuments()
    .then(numProducts => {
      totalItems = numProducts;
      return Product.find({userId: user._id})
        .skip((page - 1) * ITEMS_PER_PAGE)
        .limit(ITEMS_PER_PAGE);
    })
    .then(products => {
        user.getCart()
        .then(cart => {
            res.render(path.join(__dirname, '..', 'views', 'admin', 'admin-products'), {
                products: products, 
                pageTitle: 'Produtos(admin)', 
                activePage: 'admin-products', 
                cart: cart,
                currentPage: page,
                hasNextPage: ITEMS_PER_PAGE * page < totalItems,
                hasPreviousPage: page > 1,
                nextPage: page + 1,
                previousPage: page - 1        
            })
        })
    })
    .catch(err => {
        next(new Error(err))
    })
}

exports.getProductDetail = (req, res, next) => {
    const productId = req.params.id
    const user = req.user

    Product.findById(productId)
    .then(product => {
        user.getCart()
        .then(cart => {
            res.render(path.join(__dirname, '..', 'views', 'admin', 'admin-product-detail'), {
                product: product, 
                pageTitle: product.name, 
                activePage: 'admin-product-detail', 
                cart: cart
            })
        })
    })
    .catch(err => {
        next(new Error(err))
    })
}

exports.postDeleteProduct = (req, res, next) => {
    const productId = req.params.id
    const user = req.user

    Product.findOneAndDelete({_id: productId, userId: user._id})
    .then(prod => {
        fs.unlink(prod.url, err => {
            next(new Error(err))
        })
        const cartProduct = user.cart.items.find(p => {
            return p.productId.toString() === productId.toString()
        })

        if(cartProduct) {
            return user.deleteCartItem(productId)
            .then((result) => {
                console.log('resultado', result)
                res.redirect('/admin/admin-products')
            })
        }

        else {
            res.redirect('/admin/admin-products')
        } 
    })
    .catch(err => {
        next(new Error(err))
    })

}
    


exports.getEditProduct = (req, res) => {
    const productId = req.params.id
    const user = req.user

    Product.findById(productId)
    .then(product => {
        user.getCart()
        .then(cart => {
            res.render(path.join(__dirname, '..', 'views', 'admin', 'edit-product'), {
                product: product, 
                pageTitle: 'Editar produto', 
                activePage: 'add-product', 
                cart: cart,
                errorMessage: null,
                errorPath: null,
                userInput: {
                    name: null,
                    price: null,
                    description: null
                }
            })
        })
    })
    .catch(err => {
        next(new Error(err))
    })
}

exports.postEditProduct = (req, res, next) => {
    const user = req.user
    const productId = req.params.id
    const updatedName = req.body.productName
    const updatedImage = req.file
    console.log(updatedImage)
    const updatedPrice = req.body.productPrice
    const updatedDescription = req.body.productDescription
    const result = validationResult(req)

    if(!result.isEmpty()) {
        const errorMessage = result.array()[0].msg
        const errorPath = result.array()[0].path

        return Product.findById(productId)
        .then(product => {
            return user.getCart()
            .then(cart => {
                res.status(422).render(path.join(__dirname, '..', 'views', 'admin', 'edit-product'), {
                product: product,
                pageTitle: 'Editar produto', 
                activePage: 'add-product', 
                cart: cart,
                errorMessage: errorMessage,
                errorPath: errorPath,
                userInput: {
                    name: updatedName,
                    price: updatedPrice,
                    description: updatedDescription
                }
                })
            })
        })
        .catch(err => {
            next(new Error(err))
        })
    }
    
    Product.findById(productId)
    .then(product => {
        if(product.userId.toString() !== user._id.toString()) {
            return res.redirect('/')
        }
        product.name = updatedName
        product.price = updatedPrice
        product.description = updatedDescription
        if(updatedImage) {
            fs.unlink(product.url, err => {
                if(err) {
                    next(new Error(err))
                }
            })
            product.url = updatedImage.path
        }

        product.save()
        .then(() => {
            return res.redirect('/admin/admin-products')
        })
    })
    .catch(err => {
        next(new Error(err))
    })
}