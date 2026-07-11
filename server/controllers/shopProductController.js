const ShopProduct = require('../models/ShopProduct');
const Shop = require('../models/Shop');

// @desc    Add product to Shop (Inventory)
// @route   POST /api/shop-products
// @access  Private (Shopkeeper)
const addShopProduct = async (req, res) => {
  try {
    const { productId, price, stock, offer } = req.body;

    // Find user's shop
    const shop = await Shop.findOne({ ownerId: req.user._id });
    if (!shop) {
      return res.status(404).json({ success: false, message: 'You must register a shop first' });
    }

    if (!shop.verified) {
      return res.status(400).json({ success: false, message: 'Your shop must be verified by an admin before adding products' });
    }

    // Check if product is already added to shop
    const existingEntry = await ShopProduct.findOne({ shopId: shop._id, productId });
    if (existingEntry) {
      return res.status(400).json({ success: false, message: 'Product is already in your shop. Use update instead.' });
    }

    const shopProduct = await ShopProduct.create({
      shopId: shop._id,
      productId,
      price,
      stock,
      offer: offer || null,
    });

    const populated = await shopProduct.populate([
      { path: 'productId', populate: { path: 'category' } },
      { path: 'offer' }
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Shop's Products (Inventory list)
// @route   GET /api/shop-products/shop/:shopId
// @access  Public
const getShopProducts = async (req, res) => {
  try {
    const shopProducts = await ShopProduct.find({ shopId: req.params.shopId })
      .populate({ path: 'productId', populate: { path: 'category', select: 'name' } })
      .populate('offer');

    res.json({ success: true, count: shopProducts.length, data: shopProducts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Shop Product (Price/Stock/Offer)
// @route   PUT /api/shop-products/:id
// @access  Private (Shopkeeper)
const updateShopProduct = async (req, res) => {
  try {
    let shopProduct = await ShopProduct.findById(req.params.id);
    if (!shopProduct) {
      return res.status(404).json({ success: false, message: 'Inventory entry not found' });
    }

    // Verify shop owner
    const shop = await Shop.findById(shopProduct.shopId);
    if (!shop || shop.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this inventory item' });
    }

    const { price, stock, offer } = req.body;

    const updateFields = { updatedAt: Date.now() };
    if (price !== undefined) updateFields.price = price;
    if (stock !== undefined) updateFields.stock = stock;
    if (offer !== undefined) updateFields.offer = offer || null; // Can clear offer

    shopProduct = await ShopProduct.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
      runValidators: true,
    }).populate([
      { path: 'productId', populate: { path: 'category' } },
      { path: 'offer' }
    ]);

    res.json({ success: true, data: shopProduct });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete Shop Product (Remove from inventory)
// @route   DELETE /api/shop-products/:id
// @access  Private (Shopkeeper)
const deleteShopProduct = async (req, res) => {
  try {
    const shopProduct = await ShopProduct.findById(req.params.id);
    if (!shopProduct) {
      return res.status(404).json({ success: false, message: 'Inventory entry not found' });
    }

    // Verify shop owner
    const shop = await Shop.findById(shopProduct.shopId);
    if (!shop || shop.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to remove this inventory item' });
    }

    await shopProduct.deleteOne();
    res.json({ success: true, message: 'Product removed from your shop inventory' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addShopProduct,
  getShopProducts,
  updateShopProduct,
  deleteShopProduct,
};
