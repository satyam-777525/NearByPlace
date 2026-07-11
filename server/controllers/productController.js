const Product = require('../models/Product');

// @desc    Create Product (Add to global catalog)
// @route   POST /api/products
// @access  Private (Admin / Shopkeeper)
const createProduct = async (req, res) => {
  try {
    const { productName, brand, category, description } = req.body;

    // Check if product with same name and brand exists
    const productExists = await Product.findOne({ productName, brand });
    if (productExists) {
      return res.status(400).json({ success: false, message: 'Product already exists in catalog' });
    }

    let imageUrl = '';
    if (req.file) {
      imageUrl = req.file.imageUrl;
    }

    const product = await Product.create({
      productName,
      brand,
      category,
      description,
      image: imageUrl,
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get All Products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }

    const products = await Product.find(filter).populate('category', 'name');
    res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Product By ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete Product
// @route   DELETE /api/products/:id
// @access  Private (Admin)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await product.deleteOne();
    res.json({ success: true, message: 'Product removed from catalog' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  deleteProduct,
};
