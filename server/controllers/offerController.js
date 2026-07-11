const Offer = require('../models/Offer');
const Shop = require('../models/Shop');
const ShopProduct = require('../models/ShopProduct');

// @desc    Create new Offer for Shop
// @route   POST /api/offers
// @access  Private (Shopkeeper)
const createOffer = async (req, res) => {
  try {
    const { title, discountType, discountValue, minPurchaseAmount, description, validUntil } = req.body;

    const shop = await Shop.findOne({ ownerId: req.user._id });
    if (!shop) {
      return res.status(404).json({ success: false, message: 'You must register a shop first' });
    }

    const offer = await Offer.create({
      shopId: shop._id,
      title,
      discountType,
      discountValue,
      minPurchaseAmount: minPurchaseAmount || 0,
      description,
      validUntil,
    });

    res.status(201).json({ success: true, data: offer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Shop's Offers
// @route   GET /api/offers/shop/:shopId
// @access  Public
const getOffersForShop = async (req, res) => {
  try {
    const offers = await Offer.find({ shopId: req.params.shopId });
    res.json({ success: true, count: offers.length, data: offers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete Offer
// @route   DELETE /api/offers/:id
// @access  Private (Shopkeeper)
const deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }

    // Verify shop owner
    const shop = await Shop.findById(offer.shopId);
    if (!shop || shop.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this offer' });
    }

    // Unlink offer from all shop products first
    await ShopProduct.updateMany({ shopId: shop._id, offer: offer._id }, { offer: null });

    await offer.deleteOne();
    res.json({ success: true, message: 'Offer removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOffer,
  getOffersForShop,
  deleteOffer,
};
