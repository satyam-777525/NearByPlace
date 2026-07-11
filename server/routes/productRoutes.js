const express = require('express');
const {
  createProduct,
  getProducts,
  getProductById,
  deleteProduct,
} = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { upload, uploadImage } = require('../middleware/upload');

const router = express.Router();

router
  .route('/')
  .post(protect, authorize('admin', 'shopkeeper'), upload.single('image'), uploadImage, createProduct)
  .get(getProducts);

router
  .route('/:id')
  .get(getProductById)
  .delete(protect, authorize('admin'), deleteProduct);

module.exports = router;
