const express = require('express');
const {
  createShop,
  getShops,
  getMyShop,
  getShopById,
  updateShop,
  verifyShop,
} = require('../controllers/shopController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { upload, uploadImage } = require('../middleware/upload');

const router = express.Router();

const shopUploadFields = upload.fields([
  { name: 'logo', maxCount: 1 },
  { name: 'banner', maxCount: 1 },
]);

router
  .route('/')
  .post(protect, authorize('shopkeeper'), shopUploadFields, uploadImage, createShop)
  .get(getShops);

router.get('/my-shop', protect, authorize('shopkeeper'), getMyShop);

router
  .route('/:id')
  .get(getShopById)
  .put(protect, shopUploadFields, uploadImage, updateShop);

router.patch('/:id/verify', protect, authorize('admin'), verifyShop);

module.exports = router;
