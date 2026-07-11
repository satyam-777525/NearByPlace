import React, { useState, useEffect, useContext } from 'react';
import API from '../../api/apiService';
import { AuthContext } from '../../context/AuthContext';
import { Percent, Trash2, Calendar, Plus, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Offers = () => {
  const [shop, setShop] = useState(null);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [minPurchaseAmount, setMinPurchaseAmount] = useState('');
  const [description, setDescription] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user } = useContext(AuthContext);

  const fetchOffers = async () => {
    try {
      const shopRes = await API.get('/shops/my-shop');
      if (shopRes.data.success && shopRes.data.data) {
        const shopData = shopRes.data.data;
        setShop(shopData);

        const offerRes = await API.get(`/offers/shop/${shopData._id}`);
        if (offerRes.data.success) {
          setOffers(offerRes.data.data);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchOffers();
      setLoading(false);
    };
    loadData();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !discountValue || !description || !validUntil) {
      return toast.error('Please fill in all required fields');
    }

    try {
      setSubmitting(true);
      const { data } = await API.post('/offers', {
        title,
        discountType,
        discountValue: parseFloat(discountValue),
        minPurchaseAmount: minPurchaseAmount ? parseFloat(minPurchaseAmount) : 0,
        description,
        validUntil,
      });

      if (data.success) {
        toast.success('Offer created successfully!');
        setFormOpen(false);
        // Reset Form
        setTitle('');
        setDiscountType('percentage');
        setDiscountValue('');
        setMinPurchaseAmount('');
        setDescription('');
        setValidUntil('');
        
        // Reload offers
        fetchOffers();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create offer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this offer coupon?')) return;

    try {
      const { data } = await API.delete(`/offers/${id}`);
      if (data.success) {
        toast.success('Offer removed successfully!');
        fetchOffers();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete offer');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary-500" size={40} />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">Please register store profile details first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Active Offers & Coupons</h1>
          <p className="text-xs text-slate-400">Create discount coupons and deals for products in your store</p>
        </div>
        <button
          onClick={() => setFormOpen(!formOpen)}
          className="flex items-center gap-1 bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md"
        >
          {formOpen ? <X size={16} /> : <Plus size={16} />}
          <span>{formOpen ? 'Cancel' : 'Create Offer'}</span>
        </button>
      </div>

      {/* Offer Form */}
      {formOpen && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-md space-y-4 max-w-xl">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 border-b pb-2 mb-2">
            New Offer Parameters
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Coupon Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Festival 10% OFF"
                className="w-full px-3 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Discount Type *</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="w-full px-3 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Cash (₹)</option>
                <option value="buy_x_get_y">Buy 2 Get 1</option>
                <option value="custom">Custom Deal</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Discount Value *</label>
              <input
                type="number"
                required
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder="e.g. 10"
                className="w-full px-3 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Min Order Amount (₹)</label>
              <input
                type="number"
                value={minPurchaseAmount}
                onChange={(e) => setMinPurchaseAmount(e.target.value)}
                placeholder="e.g. 500"
                className="w-full px-3 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Expiry Date *</label>
              <input
                type="date"
                required
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3 py-2.5 border rounded-xl bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Deal Description *</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Get 10% discount on orders above ₹500 across all dairy products."
              className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none min-h-[70px]"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition-colors shadow-md disabled:opacity-50"
          >
            {submitting ? 'Creating...' : 'Launch Coupon'}
          </button>
        </form>
      )}

      {/* Offers Cards List */}
      {offers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {offers.map((offer) => (
            <div
              key={offer._id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex justify-between items-center relative overflow-hidden"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase bg-primary-100 text-primary-700 dark:bg-primary-950/20 dark:text-primary-400 px-2 py-0.5 rounded-md w-fit">
                  <Percent size={10} />
                  <span>{offer.discountType}</span>
                </div>
                <h3 className="font-extrabold text-slate-800 dark:text-white text-base mt-2">
                  {offer.title}
                </h3>
                <p className="text-xs text-slate-400 max-w-sm">{offer.description}</p>
                <div className="flex items-center gap-1 text-[10px] text-slate-400 pt-2">
                  <Calendar size={10} />
                  <span>Expires: {new Date(offer.validUntil).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Actions & Discount Info */}
              <div className="flex flex-col items-end gap-4 shrink-0 pl-4 border-l border-slate-100 dark:border-slate-800">
                <div className="text-right">
                  <div className="text-2xl font-black text-primary-500">
                    {offer.discountType === 'percentage' ? `${offer.discountValue}%` : `₹${offer.discountValue}`}
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Discount</div>
                </div>
                
                <button
                  onClick={() => handleDelete(offer._id)}
                  className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 dark:bg-slate-800 dark:hover:bg-red-950/20 hover:bg-slate-100 rounded-xl transition-colors"
                  title="Remove coupon"
                >
                  <Trash2 size={16} />
                </button>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-16 text-center text-slate-400 text-sm">
          No coupons registered yet. Click "Create Offer" to launch your first store discount deal!
        </div>
      )}

    </div>
  );
};

export default Offers;
