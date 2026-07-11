const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  shopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    required: true,
  },
  rating: {
    type: Number,
    required: [true, 'Please add a rating between 1 and 5'],
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    required: [true, 'Please add a comment'],
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Avoid user submitting multiple reviews for the same shop
ReviewSchema.index({ userId: 1, shopId: 1 }, { unique: true });

// Static method to get avg rating and save
ReviewSchema.statics.getAverageRating = async function (shopId) {
  const obj = await this.aggregate([
    {
      $match: { shopId },
    },
    {
      $group: {
        _id: '$shopId',
        averageRating: { $avg: '$rating' },
      },
    },
  ]);

  try {
    if (obj.length > 0) {
      await this.model('Shop').findByIdAndUpdate(shopId, {
        rating: Math.round(obj[0].averageRating * 10) / 10,
      });
    } else {
      await this.model('Shop').findByIdAndUpdate(shopId, {
        rating: 0,
      });
    }
  } catch (err) {
    console.error(err);
  }
};

// Call getAverageRating after save
ReviewSchema.post('save', async function () {
  await this.constructor.getAverageRating(this.shopId);
});

// Call getAverageRating before remove or when deleteOne is called
// Since mongoose v5+, pre/post('remove') works but findOneAndDelete needs a different hook. 
// We will trigger average rating calculation when saving reviews.
ReviewSchema.post('remove', async function () {
  await this.constructor.getAverageRating(this.shopId);
});

module.exports = mongoose.model('Review', ReviewSchema);
