import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../api/apiService';
import { AuthContext } from '../context/AuthContext';
import Map from '../components/MapContainer';
import { 
  Store, 
  MapPin, 
  Phone, 
  Clock, 
  Star, 
  Percent, 
  MessageSquare,
  AlertCircle,
  Loader2,
  Calendar,
  Heart
} from 'lucide-react';
import toast from 'react-hot-toast';

const ShopDetail = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review Form States
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Wishlist list
  const [wishlistIds, setWishlistIds] = useState([]);

  const fetchShopDetails = async () => {
    try {
      setLoading(true);
      const shopRes = await API.get(`/shops/${id}`);
      if (shopRes.data.success) {
        setShop(shopRes.data.data);
      }

      const prodRes = await API.get(`/shop-products/shop/${id}`);
      if (prodRes.data.success) {
        setProducts(prodRes.data.data);
      }

      const offerRes = await API.get(`/offers/shop/${id}`);
      if (offerRes.data.success) {
        setOffers(offerRes.data.data);
      }

      const revRes = await API.get(`/reviews/shop/${id}`);
      if (revRes.data.success) {
        setReviews(revRes.data.data);
      }

      // Fetch user profile to sync wishlist if customer
      if (user && user.role === 'customer') {
        const profileRes = await API.get('/auth/profile');
        if (profileRes.data.success) {
          setWishlistIds(profileRes.data.data.wishlist.map(p => p._id || p));
        }
      }

    } catch (err) {
      console.error(err);
      toast.error('Error fetching store details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShopDetails();
  }, [id, user]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return toast.error('Please enter a review comment');

    try {
      setSubmittingReview(true);
      const { data } = await API.post('/reviews', {
        shopId: id,
        rating,
        comment,
      });

      if (data.success) {
        toast.success('Review posted successfully!');
        setComment('');
        setRating(5);
        // Refresh reviews and shop details to sync rating
        fetchShopDetails();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not post review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      toast.error('Please sign up to add items to your wishlist');
      navigate('/register');
      return;
    }
    try {
      const { data } = await API.put('/auth/wishlist', { productId });
      if (data.success) {
        toast.success(data.message);
        setWishlistIds(data.wishlist || []);
      }
    } catch (err) {
      toast.error('Could not update wishlist');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary-500" size={48} />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="mx-auto text-red-500" size={48} />
        <h2 className="text-xl font-bold mt-4">Store not found</h2>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      
      {/* 1. Header Banner & Profile Logo */}
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        
        {/* Banner Picture */}
        <div className="h-48 md:h-64 bg-slate-100 dark:bg-slate-800 relative">
          {shop.banner ? (
            <img 
              src={shop.banner} 
              alt={shop.shopName} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <Store size={48} />
            </div>
          )}
        </div>

        {/* Logo and store description details */}
        <div className="p-6 pt-0 relative flex flex-col md:flex-row items-center md:items-end gap-6 -mt-10 md:-mt-16">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-white dark:bg-slate-900 p-2 shadow-md border border-slate-200 dark:border-slate-800 overflow-hidden relative z-10 shrink-0">
            {shop.logo ? (
              <img 
                src={shop.logo} 
                alt={shop.shopName} 
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <div className="w-full h-full bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-primary-500 font-bold text-2xl">
                {shop.shopName.charAt(0)}
              </div>
            )}
          </div>

          <div className="flex-grow text-center md:text-left space-y-2 mt-4 md:mt-0">
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-white leading-tight">
              {shop.shopName}
            </h1>
            
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5 bg-yellow-100 text-yellow-700 dark:bg-yellow-950/20 dark:text-yellow-500 px-2 py-0.5 rounded font-bold">
                <Star size={12} fill="currentColor" />
                <span>{shop.rating || 'New'}</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin size={14} className="text-slate-400 shrink-0" />
                <span>{shop.address}</span>
              </div>
              <div className="flex items-center gap-1">
                <Phone size={14} className="text-slate-400 shrink-0" />
                <span>{shop.phone}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock size={14} className="text-slate-400 shrink-0" />
                <span>{shop.openingTime} - {shop.closingTime}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Grid of details: Products listing / Map directions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Map / Active Offers */}
        <div className="space-y-6">
          
          {/* Geolocation Directions Map */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">Directions & Details</h2>
            <div className="h-64 rounded-xl overflow-hidden">
              <Map userLocation={{}} shops={[shop]} />
            </div>
            <a 
              href={`https://www.openstreetmap.org/directions?route=;#map=16/${shop.location?.coordinates[1]}/${shop.location?.coordinates[0]}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-sm transition-colors"
            >
              Get Directions on Map
            </a>
          </div>

          {/* Shop Offers */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-1.5">
              <Percent size={18} className="text-primary-500" />
              <span>Active Coupons</span>
            </h2>
            {offers.length > 0 ? (
              <div className="space-y-3">
                {offers.map((offer) => (
                  <div 
                    key={offer._id}
                    className="border border-dashed border-primary-500/30 bg-primary-50/50 dark:bg-primary-950/10 p-4 rounded-xl space-y-1 relative"
                  >
                    <h3 className="font-extrabold text-primary-600 dark:text-primary-400 text-sm">
                      {offer.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {offer.description}
                    </p>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 pt-1">
                      <Calendar size={10} />
                      <span>Valid until: {new Date(offer.validUntil).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-xs text-slate-400 py-6">
                No active store offers at the moment.
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Inventory Listing & Reviews */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Store Inventory catalog */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h2 className="text-xl font-bold tracking-tight border-b border-slate-100 dark:border-slate-800 pb-3">
              Available Store Products
            </h2>
            {products.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {products.map((item) => (
                  <div 
                    key={item._id}
                    className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    {/* Catalog Image */}
                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800 shrink-0">
                      {item.productId.image ? (
                        <img 
                          src={item.productId.image} 
                          alt={item.productId.productName} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-400">
                          {item.productId.productName.charAt(0)}
                        </div>
                      )}
                    </div>

                    {/* Metadata details */}
                    <div className="flex-grow min-w-0">
                      <h3 className="font-bold text-slate-800 dark:text-white text-sm truncate">
                        {item.productId.productName}
                      </h3>
                      <p className="text-xs text-slate-400 truncate">
                        {item.productId.brand}
                      </p>
                      {/* Inventory stock status */}
                      <div className="mt-1 flex items-center gap-2">
                        {item.stock > 10 ? (
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 px-2 py-0.5 rounded">
                            In Stock
                          </span>
                        ) : item.stock > 0 ? (
                          <span className="text-[10px] font-bold text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20 dark:text-yellow-400 px-2 py-0.5 rounded">
                            Low Stock ({item.stock})
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-red-600 bg-red-50 dark:bg-red-950/20 dark:text-red-400 px-2 py-0.5 rounded">
                            Out of Stock
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Price and Action */}
                    <div className="flex items-center gap-4">
                      <div className="text-right shrink-0">
                        <div className="text-xl font-black text-primary-500">
                          ₹{item.price}
                        </div>
                      </div>
                      <button
                        onClick={() => toggleWishlist(item.productId._id)}
                        className={`p-2 rounded-lg border transition-colors ${
                          wishlistIds.includes(item.productId._id)
                            ? 'border-red-200 bg-red-50 text-red-500 dark:bg-red-950/20'
                            : 'border-slate-200 dark:border-slate-700 hover:border-red-300 hover:text-red-500'
                        }`}
                      >
                        <Heart size={16} fill={wishlistIds.includes(item.productId._id) ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-slate-400 py-12">
                No items listed in store inventory yet.
              </div>
            )}
          </div>

          {/* Customer Reviews Section */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h2 className="text-xl font-bold tracking-tight border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <MessageSquare size={20} className="text-primary-500" />
              <span>Customer Reviews</span>
            </h2>

            {/* Review Form - Customer Only */}
            {user && user.role === 'customer' && (
              <form onSubmit={handleReviewSubmit} className="bg-slate-50 dark:bg-slate-850 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                  Write a review
                </h3>
                
                {/* Rating Input */}
                <div className="flex items-center gap-1.5">
                  <span className="text-sm text-slate-600 dark:text-slate-400 mr-2">Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition-transform hover:scale-110 ${
                        star <= rating ? 'text-yellow-400' : 'text-slate-350 dark:text-slate-700'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>

                {/* Comment Input */}
                <textarea
                  required
                  placeholder="Share your shopping experience with pricing and stock here..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[80px]"
                ></textarea>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            )}

            {/* Reviews list */}
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div 
                    key={rev._id}
                    className="border-b border-slate-100 dark:border-slate-800 last:border-0 pb-4 last:pb-0 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-700 dark:text-slate-350 text-sm">
                        {rev.userId?.name}
                      </span>
                      <div className="flex items-center gap-0.5 text-yellow-500 text-xs font-semibold">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            size={10} 
                            fill={i < rev.rating ? 'currentColor' : 'none'} 
                            className={i < rev.rating ? 'text-yellow-400' : 'text-slate-300 dark:text-slate-700'} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                      "{rev.comment}"
                    </p>
                    <div className="text-[10px] text-slate-400">
                      Posted on: {new Date(rev.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-xs text-slate-400 py-6">
                No reviews for this shop yet. Be the first to review!
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default ShopDetail;
