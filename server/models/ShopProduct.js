const mongoose = require('mongoose');

const ShopProductSchema = new mongoose.Schema({
  shopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    required: true,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  price: {
    type: Number,
    required: [true, 'Please add a price'],
    min: [0, 'Price cannot be negative'],
  },
  stock: {
    type: Number,
    required: [true, 'Please add stock quantity'],
    min: [0, 'Stock cannot be negative'],
    default: 0,
  },
  offer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Offer',
    default: null,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Ensure a shop can only list a product once
ShopProductSchema.index({ shopId: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('ShopProduct', ShopProductSchema);
