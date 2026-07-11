import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Layouts
import MainLayout from './layouts/MainLayout';
import ShopkeeperLayout from './layouts/ShopkeeperLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import ShopDetail from './pages/ShopDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import { PrivacyPolicyPage, TermsOfServicePage, ContactSupportPage } from './pages/SupportPages';

// Protected Customer Pages
import Wishlist from './pages/Wishlist';

// Shopkeeper Dashboard Pages
import ShopkeeperDashboard from './pages/ShopkeeperDashboard/Dashboard';
import ShopkeeperInventory from './pages/ShopkeeperDashboard/Inventory';
import ShopkeeperOffers from './pages/ShopkeeperDashboard/Offers';
import ShopkeeperProfile from './pages/ShopkeeperDashboard/Profile';

// Admin Dashboard Pages
import AdminDashboard from './pages/AdminDashboard/Dashboard';
import AdminVerifyShops from './pages/AdminDashboard/VerifyShops';
import AdminCategories from './pages/AdminDashboard/Categories';
import AdminProducts from './pages/AdminDashboard/Products';

function App() {
  return (
    <Routes>
      {/* 1. Public Facing / Customer Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="shop/:id" element={<ShopDetail />} />
        <Route path="wishlist" element={<Wishlist />} />
      </Route>

      {/* 2. Authentication Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/terms-of-service" element={<TermsOfServicePage />} />
      <Route path="/contact-support" element={<ContactSupportPage />} />

      {/* 3. Shopkeeper Dashboard Routes */}
      <Route path="/shopkeeper" element={<ShopkeeperLayout />}>
        <Route index element={<ShopkeeperDashboard />} />
        <Route path="inventory" element={<ShopkeeperInventory />} />
        <Route path="offers" element={<ShopkeeperOffers />} />
        <Route path="profile" element={<ShopkeeperProfile />} />
      </Route>

      {/* 4. Admin Management Console Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="verify-shops" element={<AdminVerifyShops />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="products" element={<AdminProducts />} />
      </Route>

      {/* Fallback 404 Route */}
      <Route 
        path="*" 
        element={
          <div className="flex h-screen flex-col items-center justify-center space-y-4">
            <h2 className="text-3xl font-black text-slate-800">404 - Page Not Found</h2>
            <p className="text-slate-400">The page you are looking for does not exist.</p>
            <a href="/" className="bg-primary-500 hover:bg-primary-600 text-white font-bold px-4 py-2 rounded-xl transition-colors">
              Return Home
            </a>
          </div>
        } 
      />
    </Routes>
  );
}

export default App;
