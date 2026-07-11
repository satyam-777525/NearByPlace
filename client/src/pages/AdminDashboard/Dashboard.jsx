import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/apiService';
import { 
  Store, 
  Layers, 
  Grid, 
  UserCheck, 
  AlertCircle, 
  Loader2,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    pendingShops: 0,
    totalShops: 0,
    totalProducts: 0,
    totalCategories: 0,
  });
  const [loading, setLoading] = useState(true);
  const [pendingList, setPendingList] = useState([]);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        setLoading(true);
        const shopRes = await API.get('/shops');
        const catRes = await API.get('/categories');
        const prodRes = await API.get('/products');

        if (shopRes.data.success && catRes.data.success && prodRes.data.success) {
          const allShops = shopRes.data.data;
          const pending = allShops.filter(s => !s.verified);
          
          setPendingList(pending.slice(0, 3)); // show top 3 pending

          setStats({
            pendingShops: pending.length,
            totalShops: allShops.length,
            totalProducts: prodRes.data.count,
            totalCategories: catRes.data.count,
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary-500" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      
      {/* Pending verification alert banner */}
      {stats.pendingShops > 0 && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-400 p-4 rounded-2xl text-sm font-semibold flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>There are {stats.pendingShops} store registration requests waiting for verification.</span>
          </div>
          <Link 
            to="/admin/verify-shops"
            className="text-xs bg-red-650 hover:bg-red-750 text-white font-bold px-3.5 py-1.5 rounded-lg transition-colors shrink-0"
          >
            Review Requests
          </Link>
        </div>
      )}

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Pending verification */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-xl">
            <AlertCircle size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">{stats.pendingShops}</div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Pending Shops</div>
          </div>
        </div>

        {/* Total shops */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-primary-50 dark:bg-primary-950/20 text-primary-500 rounded-xl">
            <Store size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">{stats.totalShops}</div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Total Stores</div>
          </div>
        </div>

        {/* Catalog products */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-secondary-50 dark:bg-secondary-950/20 text-secondary-500 rounded-xl">
            <Layers size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">{stats.totalProducts}</div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Catalog Products</div>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-500 rounded-xl">
            <Grid size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">{stats.totalCategories}</div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Categories</div>
          </div>
        </div>

      </div>

      {/* Pending reviews lists */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="text-lg font-bold">Recent Registration Enquiries</h2>
            <p className="text-xs text-slate-400">Approve or reject shopkeeper shop requests below</p>
          </div>
          <Link
            to="/admin/verify-shops"
            className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 dark:bg-red-950/20 dark:text-red-400 px-3 py-1.5 rounded-xl"
          >
            <span>Verify Shops Console</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {pendingList.length > 0 ? (
          <div className="space-y-4">
            {pendingList.map((shop) => (
              <div 
                key={shop._id}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border rounded-xl gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors"
              >
                <div>
                  <h3 className="font-bold text-sm text-slate-800 dark:text-white">{shop.shopName}</h3>
                  <div className="flex items-center gap-4 text-xs text-slate-400 mt-1">
                    <span>City: <span className="capitalize">{shop.city}</span></span>
                    <span>Owner: {shop.ownerId?.name}</span>
                    <span>Phone: {shop.phone}</span>
                  </div>
                </div>
                <Link
                  to="/admin/verify-shops"
                  className="bg-slate-900 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg hover:bg-slate-850 transition-colors"
                >
                  Manage Request
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-6 text-sm flex items-center justify-center gap-1.5">
            <CheckCircle className="text-emerald-500" size={16} />
            <span>All shop requests have been processed! No pending items.</span>
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
