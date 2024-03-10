const mongoose = require('mongoose')
const orderSchema = new mongoose.Schema({
    user: {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User'
        },
        email: {
            type: String,
            required: true
        }
    },
    products: [
        {
            productData: {
                type: Object,
                required: true
            },
            quantity: {
                type: Number,
                required: true
            }
        }
    ],
    totalValue: {
        type: Number,
        required: true
    }
})

module.exports = mongoose.model('Order', orderSchema)