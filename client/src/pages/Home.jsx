import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/apiService';
import { LocationContext } from '../context/LocationContext';
import { 
  Search, MapPin, ChevronRight, ArrowRight, Star, Percent,
  ShieldCheck, Loader2, Store, PiggyBank, Zap, Users,
  ShieldCheck as VerifiedIcon, Sparkles, Clock, TrendingDown
} from 'lucide-react';

/* ─── Product card pastel colour palettes matching Groceria reference ─── */
const CARD_PALETTES = [
  { bg: 'bg-orange-50 dark:bg-orange-950/20', badge: 'bg-orange-500', accent: 'text-orange-600' },
  { bg: 'bg-rose-50 dark:bg-rose-950/20',    badge: 'bg-rose-500',   accent: 'text-rose-600' },
  { bg: 'bg-lime-50 dark:bg-lime-950/20',    badge: 'bg-lime-500',   accent: 'text-lime-700' },
  { bg: 'bg-purple-50 dark:bg-purple-950/20',badge: 'bg-purple-500', accent: 'text-purple-600' },
];

const trendingProducts = [
  { name: 'Samsung Galaxy S25 Ultra',       brand: 'Samsung',       image: 'https://i.pinimg.com/736x/0a/40/3a/0a403adac74bec11ba0c5906ccc18019.jpg?auto=format&fit=crop&q=80&w=320', weight: '',  lowestPrice: 89999,  lowestShop: 'Raghav Phones', otherPrice: 129999,  otherShop: 'Ajay Electronics', discount: 30,  query: 'samsung s25' },
  { name: 'Safari Suitcases',     brand: 'Safari',    image: 'https://i.pinimg.com/736x/2c/d5/68/2cd568c4899dc5c581ada16d3df7c4ff.jpg?auto=format&fit=crop&q=80&w=320', weight: '5 Kg',  lowestPrice: 2000, lowestShop: 'Shivam Bags', otherPrice: 3200, otherShop: 'Gupta Bags', discount: 38,  query: 'Suitcases' },
  { name: 'Apple Macbook Air M5',     brand: 'Apple',       image: 'https://i.pinimg.com/1200x/e1/7a/76/e17a768e35baa4a2d3bac615f2324105.jpg?auto=format&fit=crop&q=80&w=320', weight: '1.24kg', lowestPrice: 120000,  lowestShop: 'Raghav Phones', otherPrice: 130000,  otherShop: 'AppleMart', discount: 8, query: 'macbook air' },
  { name: 'Fresh Potato',            brand: 'Farm Fresh', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=320', weight: '1 kg', lowestPrice: 28,  lowestShop: 'Fresh Mart', otherPrice: 32,  otherShop: 'Grocery Hub', discount: 13, query: 'Potato' },
];

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [shops, setShops]           = useState([]);
  const [offers, setOffers]         = useState([]);
  const [searchVal, setSearchVal]   = useState('');
  const [loading, setLoading]       = useState(true);

  const { city }  = useContext(LocationContext);
  const navigate  = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [catRes, shopRes] = await Promise.all([
          API.get('/categories'),
          API.get(`/shops?city=${city}&verified=true`),
        ]);
        if (catRes.data.success)  setCategories(catRes.data.data);
        if (shopRes.data.success) {
          const shopList = shopRes.data.data;
          setShops(shopList.slice(0, 4));
          if (shopList.length > 0) {
            const r = await API.get(`/offers/shop/${shopList[0]._id}`);
            if (r.data.success) setOffers(r.data.data);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [city]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchVal.trim()) navigate(`/search?query=${encodeURIComponent(searchVal.trim())}`);
  };

  if (loading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-primary-500/30 animate-float">
          <Store size={28} className="text-white" />
        </div>
        <p className="text-slate-400 text-sm font-medium animate-pulse">Loading nearby prices...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-20 pb-20">

      {/* ══════════════════════════════════════════════════════════
          1. HERO  — warm gradient, split layout, floating card
         ══════════════════════════════════════════════════════════ */}
      <section className="relative rounded-[2.5rem] overflow-hidden shadow-2xl min-h-[22rem] flex items-center">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950"></div>
        <div className="absolute top-0 right-0 w-[32rem] h-[32rem] bg-primary-500/8 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-0 left-1/4 w-[24rem] h-[24rem] bg-emerald-600/8 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay:'3s'}}></div>

        <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 p-8 md:p-14 lg:p-20 items-center">

          {/* Left copy */}
          <div className="lg:col-span-7 space-y-7 animate-slide-in-left">
            <span className="inline-flex items-center gap-2 bg-primary-500/15 text-primary-300 border border-primary-500/25 px-4 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-widest">
              <Sparkles size={12} className="text-primary-400 animate-spin-slow" />
              Real-Time Local Price Scanner
            </span>

            <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-black tracking-tight leading-[1.1] text-white">
              From Local Shops <br/>
              to Your Home.{' '}
              <span className="gradient-text">Save Every Day.</span>
            </h1>

            <p className="text-slate-400 text-base md:text-lg max-w-lg leading-relaxed">
              Compare grocery, Electronics, dairy &amp; medicine prices across verified stores near you in{' '}
              <span className="text-white font-bold capitalize underline decoration-primary-500 underline-offset-4">{city}</span>.
            </p>

            {/* Search */}
            <form onSubmit={handleSearch} className="max-w-lg">
              <div className="flex gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-2xl border border-white/10 focus-within:border-primary-500/40 transition-all duration-300">
                <div className="flex items-center gap-2 flex-grow px-3">
                  <Search size={18} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    id="home-search-input"
                    placeholder="Search Phones, clothes, mustard oil..."
                    value={searchVal}
                    onChange={(e) => setSearchVal(e.target.value)}
                    className="bg-transparent w-full focus:outline-none text-sm text-slate-800 dark:text-white placeholder:text-slate-400 font-medium"
                  />
                </div>
                <button type="submit" className="btn-primary text-sm px-5 py-3 rounded-xl shrink-0">
                  Search
                </button>
              </div>
            </form>

            {/* Quick pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {['Air Conditioner', 'Smartphone', 'Mustard Oil', 'Laptop', 'Clothes'].map((q) => (
                <button
                  key={q}
                  onClick={() => navigate(`/search?query=${q}`)}
                  className="text-xs font-semibold bg-white/10 hover:bg-primary-500/20 text-slate-300 hover:text-primary-300 border border-white/10 hover:border-primary-500/30 px-3 py-1.5 rounded-full transition-all duration-200"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Right — phone mockup */}
          <div className="lg:col-span-5 hidden lg:flex justify-end relative">
            <div className="relative animate-float-slow">
              {/* Phone shell */}
              <div className="w-72 h-[30rem] rounded-[2.5rem] border-8 border-slate-800 bg-slate-950 shadow-2xl overflow-hidden">
                {/* Status bar */}
                <div className="h-6 bg-slate-900 flex items-center justify-between px-5 text-[9px] text-slate-500">
                  <span>12:30</span><span className="w-10 h-2 bg-slate-800 rounded-full"></span><span>5G</span>
                </div>
                {/* App screen */}
                <div className="p-4 space-y-3 bg-slate-950 h-full overflow-hidden">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-primary-400">NearByPrice</span>
                    <span className="bg-emerald-500/20 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">{city}</span>
                  </div>
                  {/* Search bar mock */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2 text-[10px] text-slate-500">
                    <Search size={10}/><span>Amul Gold Milk 1L</span>
                  </div>
                  {/* Best result */}
                  <div className="bg-gradient-to-br from-primary-600 to-emerald-700 p-3.5 rounded-2xl text-white">
                    <div className="text-[8px] font-black bg-white/20 w-fit px-2 py-0.5 rounded-md mb-1.5">CHEAPEST</div>
                    <div className="font-bold text-xs">Grocery Hub Store</div>
                    <div className="flex justify-between items-end mt-2">
                      <span className="text-xl font-black">₹64<span className="text-[10px] font-normal opacity-80"> /L</span></span>
                      <span className="text-[9px] opacity-80">0.7 km away</span>
                    </div>
                  </div>
                  {/* Second result */}
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                    <div className="font-bold text-[11px] text-white">Fresh Mart Store</div>
                    <div className="flex justify-between mt-1.5">
                      <span className="text-sm font-extrabold text-slate-300">₹68</span>
                      <span className="text-[9px] text-slate-500">0.9 km</span>
                    </div>
                    <div className="text-[8px] text-emerald-400 font-bold mt-1.5 flex items-center gap-1 border-t border-slate-800 pt-1.5">
                      <Percent size={8}/> Festival 10% OFF active
                    </div>
                  </div>
                  {/* Mini map */}
                  <div className="h-16 bg-slate-900 rounded-xl border border-slate-800 relative overflow-hidden flex items-center justify-center">
                    <div className="absolute top-4 left-8 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-bounce shadow-md"></div>
                    <div className="absolute top-6 right-10 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white animate-pulse shadow-md"></div>
                    <span className="text-[8px] text-slate-600 font-bold">Map View</span>
                  </div>
                </div>
              </div>

              {/* Floating badge */}
              <div className="absolute -left-10 top-16 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2.5 border border-slate-100 dark:border-slate-700 animate-float">
                <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-950/30 rounded-xl flex items-center justify-center">
                  <Star size={16} className="text-yellow-500" fill="currentColor"/>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Top Rated</div>
                  <div className="text-xs font-black">Fresh Mart 5.0★</div>
                </div>
              </div>

              {/* Savings badge */}
              <div className="absolute -right-6 bottom-20 bg-primary-500 text-white px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2 animate-badge-bounce">
                <TrendingDown size={14}/>
                <span className="text-xs font-black">Save ₹18 today!</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          2. THREE PROMO BANNERS (Blinkit-style sub-banners)
         ══════════════════════════════════════════════════════════ */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-bold text-primary-500 uppercase tracking-widest mb-1">Deals Near You</p>
            <h2 className="text-2xl font-black tracking-tight">Today's Saving Highlights</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { src: 'https://i.pinimg.com/736x/56/0e/fa/560efa36c00b3f25ec8fab0fd58a13a9.jpg?auto=format&fit=crop&q=80&w=600', label: 'Farm Fresh', title: 'Fruits & Vegetables', sub: 'Potato, tomato, onion & exotic produce scans.' },
            { src: 'https://i.pinimg.com/736x/8e/47/31/8e47318579d0592c90dd3a1bbe66580e.jpg?auto=format&fit=crop&q=80&w=600', label: 'Save 20%',   title: 'Electronics, Appliances', sub: 'Latest gadgets and home essentials at unbeatable prices.' },
            { src: 'https://i.pinimg.com/736x/60/f8/4a/60f84a41757d10458fa4489f6a4a2230.jpg?auto=format&fit=crop&q=80&w=600', label: 'Save 15%', title: 'Clothes', sub: 'Stylish outfits for every occasion.' },
          ].map((b, i) => (
            <div key={i} className={`h-52 rounded-3xl overflow-hidden relative shadow-lg group cursor-pointer card-glow animate-fade-in-up stagger-${i+1}`}>
              <img src={b.src} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"/>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent"></div>
              <div className="absolute bottom-5 left-5 right-5 text-white space-y-1.5 z-10">
                <span className="bg-primary-500 text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg">{b.label}</span>
                <h3 className="text-lg font-extrabold leading-tight">{b.title}</h3>
                <p className="text-[11px] text-slate-300 leading-relaxed">{b.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          3. CATEGORY PILLS (compact, icon-focused like Blinkit)
         ══════════════════════════════════════════════════════════ */}
      {categories.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold text-primary-500 uppercase tracking-widest mb-1">Browse</p>
              <h2 className="text-2xl font-black tracking-tight">Shop by Category</h2>
            </div>
          </div>
          <div className={`grid gap-4 ${categories.length >= 6 ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-2 sm:grid-cols-4'}`}>
            {categories.map((cat, i) => (
              <Link
                key={cat._id}
                to={`/search?category=${cat._id}`}
                className={`group flex flex-col items-center gap-2.5 p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm hover:shadow-md hover:border-primary-400/40 hover:-translate-y-1 transition-all duration-300 animate-fade-in-up stagger-${Math.min(i+1,5)}`}
              >
                <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 group-hover:scale-105 transition-transform duration-300 flex items-center justify-center shadow-inner">
                  {cat.image
                    ? <img src={cat.image} alt={cat.name} className="w-full h-full object-cover"/>
                    : <span className="text-xl font-black text-primary-500">{cat.name.charAt(0)}</span>
                  }
                </div>
                <span className="font-extrabold text-slate-800 dark:text-slate-200 text-[11px] text-center leading-tight group-hover:text-primary-500 transition-colors">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      




      {/* ══════════════════════════════════════════════════════════
          4. PRODUCT PRICE COMPARISON CARDS (Groceria reference)
         ══════════════════════════════════════════════════════════ */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-bold text-primary-500 uppercase tracking-widest mb-1">Compare &amp; Choose</p>
            <h2 className="text-2xl font-black tracking-tight">Trending Price Comparisons</h2>
          </div>
          <Link to="/search" className="hidden sm:flex items-center gap-1 text-sm font-bold text-primary-500 hover:text-primary-600 transition-colors">
            View all <ChevronRight size={16}/>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {trendingProducts.map((prod, i) => {
            const palette = CARD_PALETTES[i % CARD_PALETTES.length];
            return (
              <div
                key={i}
                className={`bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm card-glow group animate-fade-in-up stagger-${Math.min(i+1,5)} flex flex-col`}
              >
                {/* Image block with pastel bg */}
                <div className={`relative h-44 rounded-2xl overflow-hidden ${palette.bg} flex items-center justify-center mb-4`}>
                  {/* Discount badge */}
                  <span className={`absolute top-3 left-3 ${palette.badge} text-white text-[9px] font-black px-2 py-0.5 rounded-lg animate-badge-bounce z-10`}>
                    {prod.discount}% off
                  </span>
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="h-36 object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Name */}
                <div className="mb-1">
                  <div className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">{prod.brand}</div>
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 leading-tight line-clamp-1 group-hover:text-primary-500 transition-colors">
                    {prod.name}
                  </h3>
                  <div className="text-[10px] text-slate-400 mt-0.5">{prod.category} · {prod.weight}</div>
                </div>

                {/* Price comparison */}
                <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex justify-between items-center bg-emerald-50 dark:bg-emerald-950/25 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                    <div>
                      <div className="text-[9px] text-emerald-700 dark:text-emerald-400 font-extrabold uppercase tracking-wider">Cheapest</div>
                      <div className="text-[10px] text-emerald-800 dark:text-emerald-300 font-bold">{prod.lowestShop}</div>
                    </div>
                    <span className="text-base font-black text-emerald-700 dark:text-emerald-400">₹{prod.lowestPrice}</span>
                  </div>

                  <div className="flex justify-between items-center px-3 py-1">
                    <span className="text-[10px] text-slate-400 font-semibold">{prod.otherShop}</span>
                    <span className="text-[11px] font-bold text-slate-400 line-through">₹{prod.otherPrice}</span>
                  </div>

                  <button
                    onClick={() => navigate(`/search?query=${encodeURIComponent(prod.query)}`)}
                    className="w-full btn-primary text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5"
                  >
                    Compare All Shops <ArrowRight size={12}/>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          5. ACTIVE OFFERS
         ══════════════════════════════════════════════════════════ */}
      {offers.length > 0 && (
        <section className="space-y-5">
          <div>
            <p className="text-[11px] font-bold text-primary-500 uppercase tracking-widest mb-1">Limited Time</p>
            <h2 className="text-2xl font-black tracking-tight">Active Local Deals</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {offers.map((offer, i) => (
              <div
                key={offer._id}
                className={`relative overflow-hidden rounded-3xl p-6 shadow-lg flex items-center justify-between group hover:scale-[1.01] transition-transform duration-300 animate-fade-in-up stagger-${i+1}`}
                style={{ background: i % 2 === 0 ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}
              >
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-xl group-hover:scale-125 transition-transform duration-500"></div>
                <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-black/10 rounded-full blur-lg"></div>
                <div className="space-y-2 z-10 relative">
                  <div className="flex items-center gap-1.5 text-[9px] font-black bg-white/20 border border-white/30 w-fit px-2.5 py-1 rounded-md uppercase tracking-widest">
                    <Percent size={9}/> Mega Offer
                  </div>
                  <h3 className="text-xl font-black text-white leading-tight">{offer.title}</h3>
                  <p className="text-xs text-white/80 max-w-xs leading-relaxed">{offer.description}</p>
                </div>
                <div className="text-right shrink-0 z-10 relative">
                  <div className="text-5xl font-black text-white tracking-tight">
                    {offer.discountType === 'percentage' ? `${offer.discountValue}%` : `₹${offer.discountValue}`}
                  </div>
                  <div className="text-[9px] text-white/70 uppercase tracking-widest font-bold">OFF</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════
          6. VERIFIED SHOPS
         ══════════════════════════════════════════════════════════ */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-bold text-primary-500 uppercase tracking-widest mb-1">Near You</p>
            <h2 className="text-2xl font-black tracking-tight">Verified Sellers in {city}</h2>
          </div>
          <Link to="/search" className="flex items-center gap-1 text-sm font-bold text-primary-500 hover:text-primary-600 bg-primary-50 dark:bg-primary-950/20 px-3.5 py-2 rounded-xl transition-colors">
            View All <ChevronRight size={15}/>
          </Link>
        </div>

        {shops.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {shops.map((shop, i) => (
              <div
                key={shop._id}
                onClick={() => navigate(`/shop/${shop._id}`)}
                className={`bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden card-glow group cursor-pointer animate-fade-in-up stagger-${Math.min(i+1,5)}`}
              >
                {/* Banner */}
                <div className="h-28 bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  {shop.banner
                    ? <img src={shop.banner} alt={shop.shopName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
                    : <div className="w-full h-full flex items-center justify-center"><Store size={32} className="text-slate-300"/></div>
                  }
                  <div className="absolute top-3 right-3 bg-emerald-500 text-white p-1.5 rounded-full shadow-md"><VerifiedIcon size={12}/></div>
                </div>
                {/* Body */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-base truncate group-hover:text-primary-500 transition-colors">{shop.shopName}</h3>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-1">
                      <MapPin size={11} className="text-primary-500 shrink-0"/>
                      <span className="truncate">{shop.address}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
                    <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-700 dark:text-yellow-500 px-2.5 py-1 rounded-lg text-xs font-extrabold">
                      <Star size={11} fill="currentColor"/> {shop.rating || 'New'}
                    </div>
                    <span className="text-xs font-bold text-primary-500 flex items-center gap-0.5">
                      Visit <ChevronRight size={13}/>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 text-center flex flex-col items-center gap-3 text-slate-400">
            <Store size={36} className="text-slate-300 animate-float"/>
            <p className="text-sm max-w-xs">No verified stores found in {city} yet.</p>
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════════════════════════
          7. WHY CHOOSE US — icon cards
         ══════════════════════════════════════════════════════════ */}
      <section className="py-8 px-8 bg-slate-50 dark:bg-slate-900/50 rounded-[2rem] border border-slate-100 dark:border-slate-800/60 space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-black tracking-tight">Why Search on NearByPrice?</h2>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">Absolute price transparency for local vendor products — bringing real savings back to everyday shopping.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { icon: PiggyBank, color: 'emerald', label: 'Save on Every Buy',     body: 'Spot which seller carries inventory at the lowest prices nearby, instantly.' },
            { icon: Users,     color: 'blue',    label: 'Support Local Sellers',  body: 'Direct your business to neighbourhood shops instead of massive retail chains.' },
            { icon: Star,      color: 'amber',   label: 'Community Reviews',      body: 'Read honest reviews from buyers before stepping into any local store.' },
            { icon: ShieldCheck, color: 'purple', label: 'Authentic Inventory',   body: 'Only verified stores with active badge indicators are listed in results.' },
          ].map(({ icon: Icon, color, label, body }, i) => (
            <div key={i} className={`p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl hover:shadow-lg transition-shadow duration-300 group space-y-3 animate-fade-in-up stagger-${i+1}`}>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-${color}-50 dark:bg-${color}-950/20 text-${color}-500 group-hover:scale-110 transition-transform duration-300 shadow-inner`}>
                <Icon size={22}/>
              </div>
              <h3 className="font-extrabold text-base">{label}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          8. DUAL CTA PROMO CARDS
         ══════════════════════════════════════════════════════════ */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Merchant */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex shadow-xl group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 animate-fade-in-up stagger-1">
          <div className="p-8 flex flex-col justify-between flex-grow space-y-5">
            <div className="space-y-2">
              <span className="bg-secondary-500/20 text-secondary-400 border border-secondary-500/30 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest w-fit block">Merchant Account</span>
              <h3 className="text-2xl font-black text-white leading-snug">Grow Your<br/>Retail Business</h3>
              <p className="text-slate-400 text-xs leading-relaxed">Register your store, list prices, create promo codes, and let local buyers discover your inventory instantly.</p>
            </div>
            <Link to="/register" className="inline-flex items-center gap-2 bg-white text-slate-900 px-5 py-3 rounded-2xl text-sm font-black hover:bg-slate-100 transition-colors shadow-lg w-fit group-hover:shadow-xl">
              Register Shop <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform"/>
            </Link>
          </div>
          <div className="w-44 relative overflow-hidden shrink-0 hidden sm:block">
            <img src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=300" alt="Shopkeeper" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/50 to-transparent"></div>
          </div>
        </div>

        {/* Customer */}
        <div className="bg-gradient-to-br from-primary-600 to-emerald-600 border border-primary-500/20 text-white rounded-3xl overflow-hidden flex shadow-xl group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 animate-fade-in-up stagger-2">
          <div className="p-8 flex flex-col justify-between flex-grow space-y-5 bg-slate-900/30">
            <div className="space-y-2">
              <span className="bg-white/20 text-primary-100 border border-white/20 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest w-fit block">Shopper Account</span>
              <h3 className="text-2xl font-black leading-snug">Start Saving<br/>Money Today</h3>
              <p className="text-emerald-100 text-xs leading-relaxed">Track wishlist items, post reviews, submit store ratings &amp; access exclusive coupon codes.</p>
            </div>
            <Link to="/register" className="inline-flex items-center gap-2 bg-slate-950 hover:bg-slate-900 text-white px-5 py-3 rounded-2xl text-sm font-black transition-colors shadow-lg w-fit">
              Create Account <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform"/>
            </Link>
          </div>
          <div className="w-44 relative overflow-hidden shrink-0 hidden sm:block">
            <img src="https://images.unsplash.com/photo-1506084868230-bb9d95c24759?auto=format&fit=crop&q=80&w=300" alt="Fresh food" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/80 via-transparent to-transparent"></div>
          </div>
        </div>

      </section>

    </div>
  );
};

export default Home;
