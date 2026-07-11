import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/apiService';
import { AuthContext } from '../../context/AuthContext';
import { 
  Package, 
  AlertTriangle, 
  Percent, 
  Star, 
  PlusCircle, 
  ArrowRight, 
  Store,
  Loader2 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [offersCount, setOffersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchDashboardDetails = async () => {
      try {
        setLoading(true);
        // Get shopkeeper's shop
        const shopRes = await API.get('/shops/my-shop');
        if (shopRes.data.success && shopRes.data.data) {
          const shopData = shopRes.data.data;
          setShop(shopData);

          // Get shop's inventory products
          const prodRes = await API.get(`/shop-products/shop/${shopData._id}`);
          if (prodRes.data.success) {
            setProducts(prodRes.data.data);
          }

          // Get shop's offers
          const offerRes = await API.get(`/offers/shop/${shopData._id}`);
          if (offerRes.data.success) {
            setOffersCount(offerRes.data.data.length);
          }
        }
      } catch (err) {
        console.warn('Shop not found or not verified yet:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardDetails();
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary-500" size={40} />
      </div>
    );
  }

  // If no shop exists, prompt them to register
  if (!shop) {
    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-md mt-8">
        <Store className="mx-auto text-primary-500" size={64} />
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
          Register Your Store
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          To start listing products, managing inventory pricing, and promoting active offers, you must first register your shop details (Address, Phone, and Coordinates).
        </p>
        <Link
          to="/shopkeeper/profile"
          className="inline-flex items-center gap-1.5 bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm px-6 py-3 rounded-2xl transition-colors shadow-lg shadow-primary-500/20"
        >
          <span>Register Store Details</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  const lowStockProducts = products.filter((p) => p.stock <= 10);
  const outOfStockProducts = products.filter((p) => p.stock === 0);

  return (
    <div className="space-y-8">
      
      {/* Shop Status banner */}
      {!shop.verified && (
        <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 text-yellow-800 dark:text-yellow-400 p-4 rounded-2xl text-sm font-semibold flex items-center gap-2">
          <AlertTriangle size={18} className="shrink-0" />
          <span>Your store is currently pending verification by an admin. You will be able to list items publicly once approved.</span>
        </div>
      )}

      {/* Grid of stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Total Listed Products */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-primary-50 dark:bg-primary-950/20 text-primary-500 rounded-xl">
            <Package size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">{products.length}</div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Total Products</div>
          </div>
        </div>

        {/* Low Stock Items */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-500 rounded-xl">
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">{lowStockProducts.length}</div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Low Stock Alerts</div>
          </div>
        </div>

        {/* Active Offers */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-secondary-50 dark:bg-secondary-950/20 text-secondary-500 rounded-xl">
            <Percent size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">{offersCount}</div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Active Offers</div>
          </div>
        </div>

        {/* Rating */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 rounded-xl">
            <Star size={24} fill="currentColor" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">{shop.rating || 'New'}</div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Average Rating</div>
          </div>
        </div>

      </div>

      {/* Low stock alerts panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Critical Stock Alerts</h2>
            <p className="text-xs text-slate-400">Products requiring replenishment (stock level ≤ 10)</p>
          </div>
          <Link
            to="/shopkeeper/inventory"
            className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 px-3 py-1.5 rounded-xl text-xs font-semibold"
          >
            <span>Manage Inventory</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {lowStockProducts.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {lowStockProducts.map((item) => (
              <div key={item._id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm truncate">
                    {item.productId?.productName}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{item.productId?.brand}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                    item.stock === 0 
                      ? 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400' 
                      : 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/20 dark:text-yellow-400'
                  }`}>
                    {item.stock === 0 ? 'Out of stock' : `Stock: ${item.stock} left`}
                  </span>
                  <div className="font-bold text-slate-800 dark:text-white">₹{item.price}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-6 text-sm">
            All listed products have healthy stock levels!
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
