const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Shop = require('./models/Shop');
const Category = require('./models/Category');
const Product = require('./models/Product');
const ShopProduct = require('./models/ShopProduct');
const Offer = require('./models/Offer');
const Review = require('./models/Review');

dotenv.config();

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Shop.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await ShopProduct.deleteMany();
    await Offer.deleteMany();
    await Review.deleteMany();
    await Category.collection.dropIndex('slug_1').catch(() => {});
    await Product.collection.dropIndex('slug_1').catch(() => {});
    console.log('Database cleared!');

    // 1. Seed Users
    const users = await User.create([
      {
        name: 'System Admin',
        email: 'admin@gmail.com',
        phone: '9999999999',
        password: 'adminpassword',
        role: 'admin',
        city: 'delhi',
        location: { type: 'Point', coordinates: [77.0500, 28.5900] },
      },
      {
        name: 'Ramesh Kumar (Fresh Mart)',
        email: 'ramesh@gmail.com',
        phone: '9876543210',
        password: 'password123',
        role: 'shopkeeper',
        city: 'delhi',
        location: { type: 'Point', coordinates: [77.0480, 28.5880] },
      },
      {
        name: 'Sanjay Gupta (Grocery Hub)',
        email: 'sanjay@gmail.com',
        phone: '9876543211',
        password: 'password123',
        role: 'shopkeeper',
        city: 'delhi',
        location: { type: 'Point', coordinates: [77.0620, 28.5940] },
      },
      {
        name: 'Amit Sharma (Customer)',
        email: 'amit@gmail.com',
        phone: '9111111111',
        password: 'password123',
        role: 'customer',
        city: 'delhi',
        location: { type: 'Point', coordinates: [77.0550, 28.5920] }, // Centered customer
      },
    ]);
    console.log('Users seeded!');

    const shopkeeper1 = users[1];
    const shopkeeper2 = users[2];
    const customer = users[3];

    // 2. Seed Categories
    const categories = await Category.create([
      {
        name: 'Dairy',
        description: 'Milk, Butter, Cheese, Yogurt and more fresh dairy products',
        image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=400',
      },
      {
        name: 'Groceries',
        description: 'Rice, Wheat flour, Oil, Pulses, Spices and dry grains',
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
      },
      {
        name: 'Snacks & Drinks',
        description: 'Chips, Biscuits, Soft drinks, Tea and Coffee',
        image: 'https://images.unsplash.com/photo-1599490659213-e2b9527ec087?auto=format&fit=crop&q=80&w=400',
      },
      {
        name: 'Fresh Vegetables',
        description: 'Fresh organic greens, potatoes, tomatoes and onions',
        image: 'https://images.unsplash.com/photo-1566385101042-1a010c129fa6?auto=format&fit=crop&q=80&w=400',
      },
    ]);
    console.log('Categories seeded!');

    // 3. Seed Products (Global catalog)
    const products = await Product.create([
      {
        productName: 'Amul Gold Milk 1L',
        brand: 'Amul',
        category: categories[0]._id,
        description: 'Pasteurized pasteurized full cream milk, min 6.0% fat and 9.0% SNF.',
        image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&q=80&w=400',
      },
      {
        productName: 'Fortune Mustard Oil 1L',
        brand: 'Fortune',
        category: categories[1]._id,
        description: 'Pure cold pressed mustard oil, traditional taste, pungent flavor.',
        image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=400',
      },
      {
        productName: 'Lays Classic Salted Chips',
        brand: 'Lays',
        category: categories[2]._id,
        description: 'Crispy potato chips seasoned with classic salt flavor.',
        image: 'https://images.unsplash.com/photo-1566478989037-eec170784d20?auto=format&fit=crop&q=80&w=400',
      },
      {
        productName: 'Organic Tomato 1kg',
        brand: 'Organic Farms',
        category: categories[3]._id,
        description: 'Fresh farm-picked organic red tomatoes.',
        image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=400',
      },
    ]);
    console.log('Products seeded!');

    // 4. Seed Shops
    const shops = await Shop.create([
      {
        shopName: 'Fresh Mart Store',
        ownerId: shopkeeper1._id,
        address: 'Pocket 3, Sector 12 Dwarka, New Delhi',
        city: 'delhi',
        location: { type: 'Point', coordinates: [77.0480, 28.5880] }, // ~1 km from customer
        phone: '9898989801',
        openingTime: '08:00 AM',
        closingTime: '10:00 PM',
        logo: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=200',
        banner: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&q=80&w=800',
        verified: true,
        rating: 5,
      },
      {
        shopName: 'Grocery Hub & General Store',
        ownerId: shopkeeper2._id,
        address: 'Sector 6 Market, Dwarka, New Delhi',
        city: 'delhi',
        location: { type: 'Point', coordinates: [77.0620, 28.5940] }, // ~0.8 km from customer
        phone: '9898989802',
        openingTime: '09:00 AM',
        closingTime: '09:30 PM',
        logo: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&q=80&w=200',
        banner: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&q=80&w=800',
        verified: true,
        rating: 4,
      },
    ]);
    console.log('Shops seeded!');

    const shop1 = shops[0];
    const shop2 = shops[1];

    // 5. Seed Offers
    const offers = await Offer.create([
      {
        shopId: shop1._id,
        title: 'Festival 10% OFF',
        discountType: 'percentage',
        discountValue: 10,
        minPurchaseAmount: 500,
        description: 'Get 10% discount on orders above ₹500 across all dairy products.',
        validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days later
      },
      {
        shopId: shop2._id,
        title: 'Flat ₹50 OFF',
        discountType: 'flat',
        discountValue: 50,
        minPurchaseAmount: 1000,
        description: 'Get Flat ₹50 off on total billing above ₹1000.',
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    ]);
    console.log('Offers seeded!');

    // 6. Seed Shop Products (Inventory details)
    await ShopProduct.create([
      // Shop 1 Inventory (Fresh Mart)
      {
        shopId: shop1._id,
        productId: products[0]._id, // Amul Milk
        price: 68,
        stock: 30,
        offer: offers[0]._id, // 10% Off
      },
      {
        shopId: shop1._id,
        productId: products[1]._id, // Fortune Oil
        price: 175,
        stock: 12,
      },
      {
        shopId: shop1._id,
        productId: products[3]._id, // Tomato
        price: 45,
        stock: 40,
      },

      // Shop 2 Inventory (Grocery Hub)
      {
        shopId: shop2._id,
        productId: products[0]._id, // Amul Milk (Cheaper!)
        price: 64,
        stock: 8, // Low stock!
        offer: null,
      },
      {
        shopId: shop2._id,
        productId: products[1]._id, // Fortune Oil (Expensiver)
        price: 180,
        stock: 25,
        offer: offers[1]._id,
      },
      {
        shopId: shop2._id,
        productId: products[2]._id, // Lays Chips
        price: 20,
        stock: 150,
      },
      {
        shopId: shop2._id,
        productId: products[3]._id, // Tomato (Cheaper!)
        price: 38,
        stock: 60,
      },
    ]);
    console.log('Shop Inventory seeded!');

    // 7. Seed Reviews
    await Review.create([
      {
        userId: customer._id,
        shopId: shop1._id,
        rating: 5,
        comment: 'Really fresh milk and fast response on the phone. Standard retail prices!',
      },
      {
        userId: customer._id,
        shopId: shop2._id,
        rating: 4,
        comment: 'Good discount on oil and chips. Amul milk is cheaper here but sometimes runs out of stock early.',
      },
    ]);
    console.log('Reviews seeded!');

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error: ', error);
    process.exit(1);
  }
};

seedData();
