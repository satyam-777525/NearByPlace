const express = require('express');
const { registerUser, loginUser, getUserProfile, toggleWishlist } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);
router.put('/wishlist', protect, toggleWishlist);

module.exports = router;
