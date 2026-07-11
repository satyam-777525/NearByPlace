import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LocationContext } from '../context/LocationContext';
import { 
  Search, 
  MapPin, 
  Navigation, 
  User as UserIcon, 
  LogOut, 
  Heart, 
  Store, 
  ShieldCheck, 
  Menu, 
  X,
  ChevronDown
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { city, setCity, requestBrowserLocation } = useContext(LocationContext);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Scroll detection for shadow
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const handleDetectLocation = () => requestBrowserLocation(true);

  const baseCities = [ 'Hathras', 'delhi' ,'Mathura', 'Aligarh', 'Agra', 'Noida'];
  const cityList = city && !baseCities.includes(city.toLowerCase())
    ? [...baseCities, city.toLowerCase()]
    : baseCities;

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/95 dark:bg-slate-900/95 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50' 
        : 'bg-white/80 dark:bg-slate-900/80'
    } backdrop-blur-xl border-b border-slate-100 dark:border-slate-800/60`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* ── Logo ── */}
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-primary-500/30 group-hover:shadow-primary-500/50 group-hover:scale-105 transition-all duration-200">
                <Store size={18} className="text-white" />
              </div>
              <span className="font-black text-xl tracking-tight text-slate-900 dark:text-white">
                NearBy<span className="text-primary-500">Price</span>
              </span>
            </Link>
          </div>

          {/* ── Location Picker ── */}
          <div className="hidden md:flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/70 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/60 hover:border-primary-400/50 transition-colors group cursor-pointer">
            <MapPin size={14} className="text-primary-500 shrink-0" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-transparent text-xs font-bold capitalize focus:outline-none cursor-pointer text-slate-700 dark:text-slate-200 pr-1"
            >
              {cityList.map((c) => (
                <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white capitalize">
                  {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleDetectLocation}
              title="Auto-detect my city"
              className="p-1 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded-lg text-primary-500 transition-colors"
            >
              <Navigation size={12} />
            </button>
          </div>

          {/* ── Search Bar ── */}
          <form onSubmit={handleSearchSubmit} className="flex-grow max-w-md hidden sm:block">
            <div className="relative group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={16} />
              <input
                type="text"
                placeholder="Search for Phones, Clothes, Mustard Oil..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-20 py-2.5 border border-slate-200 dark:border-slate-700/60 rounded-xl bg-slate-50 dark:bg-slate-800/60 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-400 dark:focus:border-primary-500 text-sm transition-all duration-200 placeholder:text-slate-400"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 bottom-1.5 bg-primary-500 hover:bg-primary-600 active:scale-95 text-white text-xs font-bold px-3 rounded-lg transition-all duration-150 shadow-sm shadow-primary-500/30"
              >
                Search
              </button>
            </div>
          </form>

          {/* ── Desktop Actions ── */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                {/* Wishlist */}
                <Link
                  to="/wishlist"
                  className="relative flex items-center gap-1.5 text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 transition-colors p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 group"
                >
                  <Heart size={18} className="group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold">Wishlist</span>
                </Link>

                {/* Dashboard link based on role */}
                {user.role === 'shopkeeper' && (
                  <Link
                    to="/shopkeeper"
                    className="flex items-center gap-1.5 bg-secondary-500 hover:bg-secondary-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-md shadow-secondary-500/25 hover:shadow-secondary-500/40 hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Store size={14} />
                    <span>My Shop</span>
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-md dark:bg-slate-700"
                  >
                    <ShieldCheck size={14} />
                    <span>Admin</span>
                  </Link>
                )}

                {/* User avatar + name */}
                <div className="flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-slate-700">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-400 to-emerald-500 flex items-center justify-center text-white font-black text-sm shadow-sm">
                    {user.name?.charAt(0)?.toUpperCase() || <UserIcon size={14} />}
                  </div>
                  <div className="text-left leading-tight">
                    <div className="text-[10px] text-slate-400 capitalize font-medium">{user.role}</div>
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-200 max-w-[90px] truncate">{user.name}</div>
                  </div>
                  <button
                    onClick={logout}
                    title="Sign Out"
                    className="ml-1 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                  >
                    <LogOut size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white text-sm font-semibold px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-primary-500 to-emerald-500 hover:from-primary-600 hover:to-emerald-600 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-all shadow-md shadow-primary-500/30 hover:shadow-primary-500/50 hover:-translate-y-0.5 active:translate-y-0"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* ── Mobile Menu Toggle ── */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={handleDetectLocation}
              className="p-2 bg-primary-50 dark:bg-primary-950/30 text-primary-500 rounded-xl transition-colors hover:bg-primary-100"
              title="Detect Location"
            >
              <Navigation size={17} />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

        </div>
      </div>

      {/* ── Mobile Menu ── */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-slate-100 dark:border-slate-800 ${
          mobileMenuOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="bg-white/98 dark:bg-slate-900/98 backdrop-blur-xl px-4 py-4 space-y-3">

          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="sm:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              />
            </div>
          </form>

          {/* City selector */}
          <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <MapPin size={15} className="text-primary-500" />
              <span>Location</span>
            </div>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-transparent text-sm font-bold capitalize focus:outline-none text-slate-800 dark:text-white"
            >
              {cityList.map((c) => (
                <option key={c} value={c} className="capitalize text-black">{c}</option>
              ))}
            </select>
          </div>

          {/* Auth links */}
          <div className="flex flex-col gap-2">
            {user ? (
              <>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-400 to-emerald-500 flex items-center justify-center text-white font-black">
                    {user.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 capitalize font-medium">{user.role}</div>
                    <div className="text-sm font-bold text-slate-800 dark:text-white">{user.name}</div>
                  </div>
                </div>

                <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 p-3 text-slate-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors font-medium text-sm">
                  <Heart size={17} className="text-red-500" />
                  <span>My Wishlist</span>
                </Link>

                {user.role === 'shopkeeper' && (
                  <Link to="/shopkeeper" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 p-3 bg-secondary-50 dark:bg-secondary-950/20 text-secondary-700 dark:text-secondary-400 hover:bg-secondary-100 rounded-xl transition-colors font-semibold text-sm">
                    <Store size={17} />
                    <span>Shop Dashboard</span>
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 p-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl font-semibold text-sm">
                    <ShieldCheck size={17} />
                    <span>Admin Panel</span>
                  </Link>
                )}

                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="flex items-center gap-2.5 p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl font-semibold text-sm w-full text-left transition-colors"
                >
                  <LogOut size={17} />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-2.5 text-slate-700 dark:text-slate-200 font-semibold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-sm">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="text-center py-3 bg-gradient-to-r from-primary-500 to-emerald-500 text-white rounded-xl font-bold shadow-md text-sm">
                  Get Started Free
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
