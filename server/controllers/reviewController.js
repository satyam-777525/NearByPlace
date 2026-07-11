const Review = require('../models/Review');
const Shop = require('../models/Shop');

// @desc    Add Review for a Shop
// @route   POST /api/reviews
// @access  Private (Customer)
const createReview = async (req, res) => {
  try {
    const { shopId, rating, comment } = req.body;

    // Check if shop exists
    const shop = await Shop.findById(shopId);
    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop not found' });
    }

    // Check if customer already reviewed this shop
    const existingReview = await Review.findOne({ userId: req.user._id, shopId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this shop' });
    }

    const review = await Review.create({
      userId: req.user._id,
      shopId,
      rating,
      comment,
    });

    const populated = await review.populate('userId', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get reviews for a shop
// @route   GET /api/reviews/shop/:shopId
// @access  Public
const getReviewsForShop = async (req, res) => {
  try {
    const reviews = await Review.find({ shopId: req.params.shopId })
      .populate('userId', 'name')
      .sort('-createdAt');

    res.json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createReview,
  getReviewsForShop,
};
