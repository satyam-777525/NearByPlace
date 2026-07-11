const Shop = require('../models/Shop');
const User = require('../models/User');

// @desc    Create Shop
// @route   POST /api/shops
// @access  Private (Shopkeeper)
const createShop = async (req, res) => {
  try {
    const { shopName, address, city, phone, latitude, longitude, openingTime, closingTime } = req.body;

    // Check if user already owns a shop
    const existingShop = await Shop.findOne({ ownerId: req.user._id });
    if (existingShop) {
      return res.status(400).json({ success: false, message: 'You already own a shop' });
    }

    if (!latitude || !longitude) {
      return res.status(400).json({ success: false, message: 'Please specify shop coordinates' });
    }

    // Handle files if uploaded
    let logoUrl = '';
    let bannerUrl = '';

    if (req.files) {
      if (req.files.logo && req.files.logo[0]) {
        // If uploadImage middleware processed it, it's on req.files.logo[0].imageUrl
        logoUrl = req.files.logo[0].imageUrl || `/uploads/${req.files.logo[0].filename}`;
      }
      if (req.files.banner && req.files.banner[0]) {
        bannerUrl = req.files.banner[0].imageUrl || `/uploads/${req.files.banner[0].filename}`;
      }
    }

    const shop = await Shop.create({
      shopName,
      ownerId: req.user._id,
      address,
      city: city ? city.toLowerCase() : 'delhi',
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      },
      phone,
      openingTime: openingTime || '09:00 AM',
      closingTime: closingTime || '09:00 PM',
      logo: logoUrl,
      banner: bannerUrl,
      verified: false, // Must be verified by Admin
    });

    res.status(201).json({ success: true, data: shop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get All Shops
// @route   GET /api/shops
// @access  Public
const getShops = async (req, res) => {
  try {
    const filter = {};
    if (req.query.city) {
      filter.city = req.query.city.toLowerCase();
    }
    if (req.query.verified) {
      filter.verified = req.query.verified === 'true';
    }

    const shops = await Shop.find(filter).populate('ownerId', 'name email');
    res.json({ success: true, count: shops.length, data: shops });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Current User's Shop
// @route   GET /api/shops/my-shop
// @access  Private (Shopkeeper)
const getMyShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ ownerId: req.user._id });
    if (!shop) {
      return res.status(404).json({ success: false, message: 'No shop found for this user' });
    }
    res.json({ success: true, data: shop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Shop By ID
// @route   GET /api/shops/:id
// @access  Public
const getShopById = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id).populate('ownerId', 'name email phone');
    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop not found' });
    }
    res.json({ success: true, data: shop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Shop
// @route   PUT /api/shops/:id
// @access  Private (Shopkeeper / Admin)
const updateShop = async (req, res) => {
  try {
    let shop = await Shop.findById(req.params.id);
    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop not found' });
    }

    // Check if user is shop owner or admin
    if (shop.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this shop' });
    }

    const { shopName, address, city, phone, latitude, longitude, openingTime, closingTime } = req.body;

    const updateData = {
      shopName: shopName || shop.shopName,
      address: address || shop.address,
      city: city ? city.toLowerCase() : shop.city,
      phone: phone || shop.phone,
      openingTime: openingTime || shop.openingTime,
      closingTime: closingTime || shop.closingTime,
    };

    if (longitude && latitude) {
      updateData.location = {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      };
    }

    // Handle files if uploaded
    if (req.files) {
      if (req.files.logo && req.files.logo[0]) {
        updateData.logo = req.files.logo[0].imageUrl || `/uploads/${req.files.logo[0].filename}`;
      }
      if (req.files.banner && req.files.banner[0]) {
        updateData.banner = req.files.banner[0].imageUrl || `/uploads/${req.files.banner[0].filename}`;
      }
    }

    shop = await Shop.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: shop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Shop (Verify/Reject)
// @route   PATCH /api/shops/:id/verify
// @access  Private (Admin)
const verifyShop = async (req, res) => {
  try {
    const { verified } = req.body; // true or false

    const shop = await Shop.findByIdAndUpdate(
      req.params.id,
      { verified: !!verified },
      { new: true, runValidators: true }
    );

    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop not found' });
    }

    res.json({ success: true, message: `Shop verification set to ${verified}`, data: shop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createShop,
  getShops,
  getMyShop,
  getShopById,
  updateShop,
  verifyShop,
};
