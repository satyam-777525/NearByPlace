const mongoose = require('mongoose');

const ShopSchema = new mongoose.Schema({
  shopName: {
    type: String,
    required: [true, 'Please add a shop name'],
    trim: true,
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  address: {
    type: String,
    required: [true, 'Please add a shop address'],
  },
  city: {
    type: String,
    required: [true, 'Please add the city'],
    lowercase: true,
    trim: true,
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
  },
  phone: {
    type: String,
    required: [true, 'Please add a contact phone number'],
  },
  openingTime: {
    type: String,
    default: '09:00 AM',
  },
  closingTime: {
    type: String,
    default: '09:00 PM',
  },
  logo: {
    type: String,
    default: '', // Default logo URL
  },
  banner: {
    type: String,
    default: '', // Default banner image URL
  },
  verified: {
    type: Boolean,
    default: false,
  },
  rating: {
    type: Number,
    default: 0,
    min: [0, 'Rating must be at least 0'],
    max: [5, 'Rating must be at most 5'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Set geospatial index
ShopSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Shop', ShopSchema);
