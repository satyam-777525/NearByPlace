const mongoose = require('mongoose');

const OfferSchema = new mongoose.Schema({
  shopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Please add an offer title'],
    trim: true,
  },
  discountType: {
    type: String,
    enum: ['percentage', 'flat', 'buy_x_get_y', 'custom'],
    required: [true, 'Please specify the discount type'],
  },
  discountValue: {
    type: Number,
    required: [true, 'Please specify the discount value (percentage or amount)'],
    min: [0, 'Discount value cannot be negative'],
  },
  minPurchaseAmount: {
    type: Number,
    default: 0,
    min: [0, 'Minimum purchase amount cannot be negative'],
  },
  description: {
    type: String,
    required: [true, 'Please add a description for the offer'],
  },
  validUntil: {
    type: Date,
    required: [true, 'Please specify the expiration date of the offer'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Offer', OfferSchema);
