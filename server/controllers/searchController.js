const Product = require('../models/Product');
const ShopProduct = require('../models/ShopProduct');
const Shop = require('../models/Shop');
const mongoose = require('mongoose');

// @desc    Search and compare product prices across nearby shops
// @route   GET /api/search
// @access  Public
const searchProducts = async (req, res) => {
  try {
    const { query, category, latitude, longitude, sortBy, maxDistance, city } = req.query;

    let productFilter = {};
    
    // Filter products by category if provided
    if (category) {
      productFilter.category = new mongoose.Types.ObjectId(category);
    }

    // Filter products by query string if provided
    if (query) {
      productFilter.$or = [
        { productName: { $regex: query, $options: 'i' } },
        { brand: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
      ];
    }

    // Find products matching catalog filter
    const products = await Product.find(productFilter);
    if (products.length === 0) {
      return res.json({ success: true, count: 0, data: [] });
    }

    const productIds = products.map((p) => p._id);

    // Build Aggregation Pipeline
    const pipeline = [];

    // GeoNear Stage if coordinates are provided
    const hasCoordinates = latitude !== undefined && longitude !== undefined;
    if (hasCoordinates) {
      const geoQuery = { verified: true };
      if (city) {
        geoQuery.city = city.toLowerCase();
      }

      pipeline.push({
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          distanceField: 'distance', // outputs distance in meters
          spherical: true,
          query: geoQuery,
          maxDistance: maxDistance ? parseFloat(maxDistance) : 50000, // default max 50km
        },
      });
    } else {
      // Normal match for verified shops if coordinates are not provided
      const shopFilter = { verified: true };
      if (city) {
        shopFilter.city = city.toLowerCase();
      }

      // We start the pipeline with matching shops
      pipeline.push({
        $match: shopFilter,
      });
    }

    // Join with ShopProducts (inventory items) that sell our matched products
    pipeline.push(
      {
        $lookup: {
          from: 'shopproducts',
          let: { shopId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$shopId', '$$shopId'] },
                    { $in: ['$productId', productIds] },
                  ],
                },
              },
            },
          ],
          as: 'inventory',
        },
      },
      {
        $unwind: '$inventory',
      }
    );

    // Join with Product details
    pipeline.push(
      {
        $lookup: {
          from: 'products',
          localField: 'inventory.productId',
          foreignField: '_id',
          as: 'productDetails',
        },
      },
      {
        $unwind: '$productDetails',
      }
    );

    // Join with Category details
    pipeline.push(
      {
        $lookup: {
          from: 'categories',
          localField: 'productDetails.category',
          foreignField: '_id',
          as: 'categoryDetails',
        },
      },
      {
        $unwind: { path: '$categoryDetails', preserveNullAndEmptyArrays: true },
      }
    );

    // Join with Offers details
    pipeline.push(
      {
        $lookup: {
          from: 'offers',
          localField: 'inventory.offer',
          foreignField: '_id',
          as: 'offerDetails',
        },
      },
      {
        $unwind: { path: '$offerDetails', preserveNullAndEmptyArrays: true },
      }
    );

    // Reshape the output
    pipeline.push({
      $project: {
        _id: '$inventory._id',
        price: '$inventory.price',
        stock: '$inventory.stock',
        updatedAt: '$inventory.updatedAt',
        shop: {
          _id: '$_id',
          shopName: '$shopName',
          address: '$address',
          city: '$city',
          phone: '$phone',
          rating: '$rating',
          logo: '$logo',
          banner: '$banner',
          location: '$location',
        },
        product: {
          _id: '$productDetails._id',
          productName: '$productDetails.productName',
          brand: '$productDetails.brand',
          description: '$productDetails.description',
          image: '$productDetails.image',
          category: '$categoryDetails.name',
        },
        distance: hasCoordinates ? { $divide: ['$distance', 1000] } : { $literal: null }, // Convert meters to km
        offer: '$offerDetails',
      },
    });

    // Sorting
    let sortStage = {};
    if (sortBy === 'price') {
      sortStage = { price: 1 }; // Cheapest first
    } else if (sortBy === 'distance' && hasCoordinates) {
      sortStage = { distance: 1 }; // Nearest first
    } else if (sortBy === 'rating') {
      sortStage = { 'shop.rating': -1 }; // Highest rated shop first
    } else {
      sortStage = { price: 1 }; // Default cheapest first
    }

    pipeline.push({
      $sort: sortStage,
    });

    const results = await Shop.aggregate(pipeline);

    res.json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  searchProducts,
};
