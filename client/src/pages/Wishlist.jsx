import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/apiService';
import { AuthContext } from '../context/AuthContext';
import { Heart, Search, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchWishlist = async () => {
      try {
        setLoading(true);
        const { data } = await API.get('/auth/profile');
        if (data.success) {
          setWishlist(data.data.wishlist || []);
        }
      } catch (err) {
        console.error(err);
        toast.error('Error fetching wishlist');
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [user]);

  const handleRemove = async (productId) => {
    try {
      const { data } = await API.put('/auth/wishlist', { productId });
      if (data.success) {
        setWishlist((prev) => prev.filter((p) => p._id !== productId));
        toast.success('Removed product from wishlist');
      }
    } catch (err) {
      toast.error('Could not remove product');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary-500" size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
        <Heart size={24} className="text-red-500" fill="currentColor" />
        <span>My Wishlist</span>
      </h1>

      {wishlist.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((product) => (
            <div
              key={product._id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm p-4 hover:shadow-md hover:border-red-500/20 transition-all flex gap-4"
            >
              {/* Product Image */}
              <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-xl overflow-hidden shrink-0 border border-slate-100 dark:border-slate-800">
                {product.image ? (
                  <img 
                    src={product.image} 
                    alt={product.productName} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-slate-400">
                    {product.productName.charAt(0)}
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="flex-grow min-w-0 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 px-2 py-0.5 rounded font-bold uppercase">
                    {product.brand}
                  </span>
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm truncate mt-1">
                    {product.productName}
                  </h3>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Link
                    to={`/search?query=${encodeURIComponent(product.productName)}`}
                    className="text-xs text-primary-500 hover:text-primary-600 font-bold flex items-center gap-0.5"
                  >
                    <span>Compare Prices</span>
                    <ArrowRight size={12} />
                  </Link>

                  <button
                    onClick={() => handleRemove(product._id)}
                    className="text-[10px] text-red-500 hover:text-red-650 font-semibold"
                  >
                    Remove
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-16 text-center space-y-4 shadow-sm">
          <Heart className="mx-auto text-slate-200 dark:text-slate-800" size={64} />
          <h3 className="text-lg font-bold text-slate-600 dark:text-slate-350">
            Your Wishlist is Empty
          </h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Save products you search for to easily scan their pricing and verify stock levels later!
          </p>
          <Link
            to="/"
            className="inline-block bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-colors"
          >
            Start Searching
          </Link>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
