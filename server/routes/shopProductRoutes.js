const express = require('express');
const {
  addShopProduct,
  getShopProducts,
  updateShopProduct,
  deleteShopProduct,
} = require('../controllers/shopProductController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

const router = express.Router();

router
  .route('/')
  .post(protect, authorize('shopkeeper'), addShopProduct);

router.get('/shop/:shopId', getShopProducts);

router
  .route('/:id')
  .put(protect, authorize('shopkeeper'), updateShopProduct)
  .delete(protect, authorize('shopkeeper'), deleteShopProduct);

module.exports = router;
