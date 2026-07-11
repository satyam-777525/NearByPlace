const express = require('express');
const { createOffer, getOffersForShop, deleteOffer } = require('../controllers/offerController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

const router = express.Router();

router
  .route('/')
  .post(protect, authorize('shopkeeper'), createOffer);

router.get('/shop/:shopId', getOffersForShop);

router.delete('/:id', protect, authorize('shopkeeper'), deleteOffer);

module.exports = router;
