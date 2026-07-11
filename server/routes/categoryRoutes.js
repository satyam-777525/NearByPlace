const express = require('express');
const { createCategory, getCategories, deleteCategory } = require('../controllers/categoryController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { upload, uploadImage } = require('../middleware/upload');

const router = express.Router();

router
  .route('/')
  .post(protect, authorize('admin'), upload.single('image'), uploadImage, createCategory)
  .get(getCategories);

router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;
