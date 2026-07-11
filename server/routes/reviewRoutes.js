const express = require('express');
const { createReview, getReviewsForShop } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

const router = express.Router();

router
  .route('/')
  .post(protect, authorize('customer'), createReview);

router.get('/shop/:shopId', getReviewsForShop);

module.exports = router;
