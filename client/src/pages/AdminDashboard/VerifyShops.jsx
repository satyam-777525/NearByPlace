import React, { useState, useEffect } from 'react';
import API from '../../api/apiService';
import { Check, X, AlertTriangle, Store, ShieldAlert, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const VerifyShops = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'verified'

  const fetchShops = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/shops');
      if (data.success) {
        setShops(data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Error fetching shops listing');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);

  const handleVerify = async (id, isApprove) => {
    try {
      const { data } = await API.patch(`/shops/${id}/verify`, {
        verified: isApprove,
      });

      if (data.success) {
        toast.success(isApprove ? 'Shop approved successfully!' : 'Shop verification revoked!');
        // Refresh list
        fetchShops();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification update failed');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary-500" size={40} />
      </div>
    );
  }

  const pendingShops = shops.filter((s) => !s.verified);
  const verifiedShops = shops.filter((s) => s.verified);
  const activeList = activeTab === 'pending' ? pendingShops : verifiedShops;

  return (
    <div className="space-y-6">
      
      {/* Header controls */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Verify Shop Registrations</h1>
        <p className="text-xs text-slate-400">Approve new sellers to list prices on the dynamic nearby search engine</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-6 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
            activeTab === 'pending'
              ? 'border-red-500 text-red-500'
              : 'border-transparent text-slate-400 hover:text-slate-650'
          }`}
        >
          Pending Approvals ({pendingShops.length})
        </button>
        <button
          onClick={() => setActiveTab('verified')}
          className={`px-6 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
            activeTab === 'verified'
              ? 'border-red-500 text-red-500'
              : 'border-transparent text-slate-400 hover:text-slate-650'
          }`}
        >
          Verified Stores ({verifiedShops.length})
        </button>
      </div>

      {/* Display List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {activeList.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {activeList.map((shop) => (
              <div 
                key={shop._id}
                className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
              >
                {/* Shop Metadata */}
                <div className="flex gap-4 items-start">
                  <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 shrink-0">
                    <Store size={24} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-base text-slate-800 dark:text-white">{shop.shopName}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{shop.address}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-400 font-semibold pt-1 uppercase tracking-wide">
                      <span>City: {shop.city}</span>
                      <span>Owner: {shop.ownerId?.name || 'N/A'}</span>
                      <span>Owner Email: {shop.ownerId?.email || 'N/A'}</span>
                      <span>Phone: {shop.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 w-full md:w-auto shrink-0 border-t md:border-t-0 pt-4 md:pt-0">
                  {activeTab === 'pending' ? (
                    <>
                      <button
                        onClick={() => handleVerify(shop._id, true)}
                        className="flex-grow md:flex-grow-0 flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors"
                      >
                        <Check size={14} />
                        <span>Approve Seller</span>
                      </button>
                      <button
                        onClick={() => handleVerify(shop._id, false)}
                        className="flex-grow md:flex-grow-0 flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
                      >
                        <X size={14} />
                        <span>Reject</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleVerify(shop._id, false)}
                      className="flex-grow md:flex-grow-0 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs px-4 py-2.5 rounded-xl border border-red-200 transition-colors"
                    >
                      <ShieldAlert size={14} />
                      <span>Revoke Verification</span>
                    </button>
                  )}
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400 text-sm">
            {activeTab === 'pending'
              ? 'No pending shopkeeper verify requests found.'
              : 'No verified stores found on the system.'}
          </div>
        )}
      </div>

    </div>
  );
};

export default VerifyShops;
