import React, { useState, useEffect, useContext } from 'react';
import API from '../../api/apiService';
import { AuthContext } from '../../context/AuthContext';
import { LocationContext } from '../../context/LocationContext';
import { 
  Store, 
  MapPin, 
  Phone, 
  Clock, 
  Upload, 
  MapPinIcon, 
  Loader2,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [shopName, setShopName] = useState('');
  const [address, setAddress] = useState('');
  const [cityField, setCityField] = useState('delhi');
  const [phoneField, setPhoneField] = useState('');
  const [openingTime, setOpeningTime] = useState('09:00 AM');
  const [closingTime, setClosingTime] = useState('09:00 PM');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  
  // Image files
  const [logoFile, setLogoFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);

  // Previews
  const [logoPreview, setLogoPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');

  const { user } = useContext(AuthContext);
  const { coordinates } = useContext(LocationContext);

  const fetchShop = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/shops/my-shop');
      if (data.success && data.data) {
        const s = data.data;
        setShop(s);
        setShopName(s.shopName);
        setAddress(s.address);
        setCityField(s.city || 'delhi');
        setPhoneField(s.phone);
        setOpeningTime(s.openingTime);
        setClosingTime(s.closingTime);
        
        if (s.location && s.location.coordinates) {
          setLongitude(s.location.coordinates[0].toString());
          setLatitude(s.location.coordinates[1].toString());
        }

        setLogoPreview(s.logo);
        setBannerPreview(s.banner);
      } else {
        // Preset GPS fallback if no shop exists
        setLatitude(coordinates.latitude.toString());
        setLongitude(coordinates.longitude.toString());
      }
    } catch (err) {
      console.warn('Profile not registered yet');
      // Set geolocation fallbacks
      if (coordinates) {
        setLatitude(coordinates.latitude.toString());
        setLongitude(coordinates.longitude.toString());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShop();
  }, [user, coordinates]);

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

  const handleCaptureGPS = () => {
    if (!navigator.geolocation) {
      return toast.error('Geolocation is not supported by your browser');
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setLatitude(lat.toString());
        setLongitude(lng.toString());
        
        // Retrieve city name via Nominatim
        const detectedCity = await getCityNameFromCoords(lat, lng);
        setCityField(detectedCity);
        
        toast.success(`Store coordinates and city (${detectedCity.toUpperCase()}) captured!`);
      },
      (error) => {
        toast.error('Could not capture GPS location. Type coordinates manually.');
      }
    );
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!shopName || !address || !phoneField || !latitude || !longitude) {
      return toast.error('Please fill in all required fields');
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('shopName', shopName);
      formData.append('address', address);
      formData.append('city', cityField);
      formData.append('phone', phoneField);
      formData.append('openingTime', openingTime);
      formData.append('closingTime', closingTime);
      formData.append('latitude', latitude);
      formData.append('longitude', longitude);

      if (logoFile) formData.append('logo', logoFile);
      if (bannerFile) formData.append('banner', bannerFile);

      let res;
      if (shop) {
        // Update Shop
        res = await API.put(`/shops/${shop._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        // Create Shop
        res = await API.post('/shops', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      if (res.data.success) {
        toast.success(shop ? 'Shop details updated!' : 'Shop registered successfully!');
        fetchShop(); // reload
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not register store details');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-primary-500" size={40} />
      </div>
    );
  }

  const baseCities = ['delhi', 'mumbai', 'bangalore', 'pune', 'kolkata', 'chennai'];
  const profileCities = cityField && !baseCities.includes(cityField.toLowerCase())
    ? [...baseCities, cityField.toLowerCase()]
    : baseCities;

  return (
    <div className="space-y-6 max-w-3xl">
      
      {/* Verification alerts */}
      {shop && (
        <div className={`p-4 rounded-2xl text-sm font-semibold flex items-center gap-2 border ${
          shop.verified
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900'
            : 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-400 dark:border-yellow-900'
        }`}>
          {shop.verified ? (
            <>
              <CheckCircle size={18} />
              <span>Your store is verified. Your product pricing and stock details are publicly visible!</span>
            </>
          ) : (
            <>
              <AlertTriangle size={18} />
              <span>Your store profile is pending verification. Admin approval is required before listing products.</span>
            </>
          )}
        </div>
      )}

      {/* Main profile form card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">
            {shop ? 'Edit Store Profile' : 'Register Store Details'}
          </h1>
          <p className="text-xs text-slate-400">Configure address, photos, operating hours, and location coords</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Logo & Banner Upload Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Logo Upload Panel */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Store Logo</label>
              <div className="relative w-32 h-32 mx-auto rounded-2xl border-2 border-dashed border-slate-350 dark:border-slate-700 flex flex-col items-center justify-center overflow-hidden hover:border-primary-500 transition-colors">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-slate-400">
                    <Upload size={24} className="mx-auto" />
                    <span className="block text-[10px] mt-1 font-bold">Upload Logo</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            </div>

            {/* Banner Upload Panel */}
            <div className="md:col-span-2 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Store Banner Image</label>
              <div className="relative h-32 rounded-2xl border-2 border-dashed border-slate-350 dark:border-slate-700 flex flex-col items-center justify-center overflow-hidden hover:border-primary-500 transition-colors">
                {bannerPreview ? (
                  <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-slate-400">
                    <Upload size={24} className="mx-auto" />
                    <span className="block text-[10px] mt-1 font-bold">Upload Cover Banner</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Store Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Store Name *</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                  placeholder="e.g. Fresh Mart Store"
                />
                <Store className="absolute left-3 top-3 text-slate-400" size={16} />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Store Contact Phone *</label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  value={phoneField}
                  onChange={(e) => setPhoneField(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                  placeholder="e.g. 9876543210"
                />
                <Phone className="absolute left-3 top-3 text-slate-400" size={16} />
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Address */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Physical Address *</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                  placeholder="e.g. Pocket 3, Sector 12 Dwarka, New Delhi"
                />
                <MapPin className="absolute left-3 top-3 text-slate-400" size={16} />
              </div>
            </div>

            {/* City */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">City *</label>
              <select
                value={cityField}
                onChange={(e) => setCityField(e.target.value)}
                className="w-full px-3 py-2.5 border rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none capitalize"
              >
                {profileCities.map((c) => (
                  <option key={c} value={c} className="capitalize">
                    {c}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Timing opening */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Opening Hour</label>
              <div className="relative">
                <input
                  type="text"
                  value={openingTime}
                  onChange={(e) => setOpeningTime(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                  placeholder="08:00 AM"
                />
                <Clock className="absolute left-3 top-3 text-slate-400" size={16} />
              </div>
            </div>

            {/* Timing closing */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Closing Hour</label>
              <div className="relative">
                <input
                  type="text"
                  value={closingTime}
                  onChange={(e) => setClosingTime(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                  placeholder="10:00 PM"
                />
                <Clock className="absolute left-3 top-3 text-slate-400" size={16} />
              </div>
            </div>

            {/* Geo Latitude */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Latitude Coords *</label>
              <input
                type="text"
                required
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="w-full px-3 py-2.5 border rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                placeholder="28.5920"
              />
            </div>

            {/* Geo Longitude */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Longitude Coords *</label>
              <input
                type="text"
                required
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="w-full px-3 py-2.5 border rounded-2xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
                placeholder="77.0550"
              />
            </div>

          </div>

          <button
            type="button"
            onClick={handleCaptureGPS}
            className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 px-4 py-2 rounded-xl text-xs font-bold transition-all"
          >
            <MapPinIcon size={14} className="text-secondary-500" />
            <span>Detect Current Location GPS Coords</span>
          </button>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="submit"
              disabled={submitting}
              className="bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm px-6 py-3 rounded-2xl transition-colors shadow-lg shadow-primary-500/20 disabled:opacity-50"
            >
              {submitting ? 'Saving Details...' : shop ? 'Save Changes' : 'Register Store Profile'}
            </button>
          </div>

        </form>
      </div>

    </div>
  );
};

export default Profile;
