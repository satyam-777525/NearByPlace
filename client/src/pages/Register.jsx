import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LocationContext } from '../context/LocationContext';
import { User as UserIcon, Mail, Phone, Lock, MapPin, Loader2, ArrowRight, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'customer',
    city: 'delhi',
    latitude: '',
    longitude: '',
  });

  const [detecting, setDetecting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, user } = useContext(AuthContext);
  const { coordinates, requestBrowserLocation } = useContext(LocationContext);
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'shopkeeper') {
        navigate('/shopkeeper');
      } else if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  }, [user, navigate]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const getCityNameFromCoords = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`,
        {
          headers: {
            'Accept-Language': 'en',
            'User-Agent': 'NearByPrice-App',
          },
        }
      );
      const data = await response.json();
      if (data && data.address) {
        const detectedCity = 
          data.address.city || 
          data.address.town || 
          data.address.suburb || 
          data.address.village || 
          data.address.county || 
          'delhi';
        return detectedCity.toLowerCase();
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
    }
    return 'delhi';
  };

  const handleDetectLocation = () => {
    setDetecting(true);
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      setDetecting(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        // Retrieve exact city name via Nominatim
        const detectedCity = await getCityNameFromCoords(lat, lng);
        
        setFormData((prev) => ({
          ...prev,
          latitude: lat.toString(),
          longitude: lng.toString(),
          city: detectedCity,
        }));
        setDetecting(false);
        toast.success(`Coordinates and city (${detectedCity.toUpperCase()}) captured successfully!`);
      },
      (error) => {
        console.warn('Geolocation capture error:', error.message);
        toast.error('Could not fetch GPS coordinates. Please type manually.');
        setDetecting(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      return toast.error('Please fill in all required fields');
    }

    // Set default coordinates if not populated
    let payload = { ...formData };
    if (!payload.latitude || !payload.longitude) {
      payload.latitude = coordinates.latitude.toString();
      payload.longitude = coordinates.longitude.toString();
    }

    try {
      setIsSubmitting(true);
      const data = await register(payload);
      if (data.role === 'shopkeeper') {
        navigate('/shopkeeper');
      } else if (data.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };
  const baseCities = ['delhi', 'mumbai', 'bangalore', 'pune', 'kolkata', 'chennai'];
  const registerCities = formData.city && !baseCities.includes(formData.city.toLowerCase())
    ? [...baseCities, formData.city.toLowerCase()]
    : baseCities;

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden">
        
        {/* Decorator background blobs */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary-500/10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-secondary-500/10 rounded-full blur-2xl"></div>

        <div className="text-center relative">
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Create an Account
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Sign up to access dashboards, wishlist, and reviews
          </p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Full Name *
            </label>
            <div className="relative">
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Amit Sharma"
              />
              <UserIcon className="absolute left-3.5 top-3 text-slate-400" size={16} />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Email Address *
            </label>
            <div className="relative">
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="amit@gmail.com"
              />
              <Mail className="absolute left-3.5 top-3 text-slate-400" size={16} />
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Phone Number *
            </label>
            <div className="relative">
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="9876543210"
              />
              <Phone className="absolute left-3.5 top-3 text-slate-400" size={16} />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Password *
            </label>
            <div className="relative">
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="••••••••"
              />
              <Lock className="absolute left-3.5 top-3 text-slate-400" size={16} />
            </div>
          </div>

          {/* Account Role Selection */}
          <div className="grid grid-cols-2 gap-3 py-1">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'customer' })}
              className={`py-2 px-3 rounded-2xl border text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
                formData.role === 'customer'
                  ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-950/20 dark:text-primary-400'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850'
              }`}
            >
              {formData.role === 'customer' && <Check size={16} />}
              <span>Customer</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'shopkeeper' })}
              className={`py-2 px-3 rounded-2xl border text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
                formData.role === 'shopkeeper'
                  ? 'border-secondary-500 bg-secondary-50 text-secondary-700 dark:bg-secondary-950/20 dark:text-secondary-400'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850'
              }`}
            >
              {formData.role === 'shopkeeper' && <Check size={16} />}
              <span>Shopkeeper</span>
            </button>
          </div>

          {/* City Selector */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Select City *
              </label>
              <select
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 capitalize"
              >
                {registerCities.map((c) => (
                  <option key={c} value={c} className="capitalize">
                    {c}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Geolocation Coordinate Capture */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Store Geolocation
              </label>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={detecting}
                className="w-full flex items-center justify-center gap-1 px-3 py-2.5 border border-slate-200 dark:border-slate-700 hover:border-primary-500 rounded-2xl text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 text-xs font-semibold hover:text-primary-500 dark:hover:text-primary-400 transition-colors disabled:opacity-50"
              >
                {detecting ? (
                  <Loader2 className="animate-spin" size={14} />
                ) : (
                  <MapPin size={14} />
                )}
                <span>Capture GPS</span>
              </button>
            </div>
          </div>

          {/* Hidden coordinate displays */}
          {formData.latitude && formData.longitude && (
            <div className="text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 p-2 rounded-xl text-center">
              Coordinates Locked: {parseFloat(formData.latitude).toFixed(4)}, {parseFloat(formData.longitude).toFixed(4)}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-transparent text-sm font-semibold rounded-2xl text-white bg-primary-500 hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all shadow-lg shadow-primary-500/25 disabled:opacity-75"
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <>
                <span>Sign Up</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-primary-500 hover:text-primary-600 transition-colors">
            Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Register;
