const mongoose = require('mongoose')
const userSchema = new mongoose.Schema({

    email: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    cart: {
        items: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                    required: true
                },
                price: {
                    type: Number,
                    required: true
                },
                quantity: {
                    type: Number,
                    required: true
                }
            }
        ],
        totalPrice: {
            type: Number,
            default: 0
        }
    }
})

userSchema.methods.addToCart = function(product) {
    const cartProductIndex = this.cart.items.findIndex(cp => {
        return cp.productId.toString() === product._id.toString()
    })
    const updatedCart = {...this.cart}

    if(cartProductIndex >= 0) {
        updatedCart.items[cartProductIndex].quantity++
    }
    else {
        updatedCart.items.push({productId: product._id, price: +product.price, quantity: 1})
    }
    updatedCart.totalPrice += +product.price
    this.cart = updatedCart
    return this.save()
}

userSchema.methods.getCart = function() {
    return this
    .populate('cart.items.productId')
    .then(user => {
        return user.cart
    })
}

userSchema.methods.deleteCartItem = function(productId) {
const newCart = {...this.cart}

newCart.items = newCart.items.filter(p => {
    if(p.productId.toString() !== productId.toString()) {
        return true
    }

    newCart.totalPrice -= +p.price * +p.quantity
    return false
})

this.cart = newCart
return this.save()
}

userSchema.methods.clearCart = function() {
    this.cart = {items: [], totalPrice: 0}
    return this.save()
}

module.exports = mongoose.model('User', userSchema)