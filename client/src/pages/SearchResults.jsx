import React, { useState, useEffect, useContext } from 'react';
import { useLocation, Link } from 'react-router-dom';
import API from '../api/apiService';
import { LocationContext } from '../context/LocationContext';
import Map from '../components/MapContainer';
import { 
  SlidersHorizontal, 
  Map as MapIcon, 
  List, 
  Star, 
  MapPin, 
  Phone, 
  Percent, 
  AlertCircle,
  Loader2
} from 'lucide-react';

const SearchResults = () => {
  const [results, setResults] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState('');
  const [maxDistance, setMaxDistance] = useState(3000); // in km
  const [sortBy, setSortBy] = useState('price'); // 'price' | 'distance' | 'rating'

  const { coordinates, city } = useContext(LocationContext);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get('query') || '';
  const initialCategory = searchParams.get('category') || '';

  // Synchronize URL Category to State
  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  // Load Categories on mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const { data } = await API.get('/categories');
        if (data.success) {
          setCategories(data.data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadCategories();
  }, []);

  // Fetch search results when query, coordinates, or filters change
  useEffect(() => {
    const fetchSearchResults = async () => {
      try {
        setLoading(true);
        const params = {
          city,
          sortBy,
          maxDistance: maxDistance * 1000, // convert to meters
        };

        if (query) params.query = query;
        if (selectedCategory) params.category = selectedCategory;

        // Pass user's coordinates if available
        if (coordinates && coordinates.latitude) {
          params.latitude = coordinates.latitude;
          params.longitude = coordinates.longitude;
        }

        const { data } = await API.get('/search', { params });
        if (data.success) {
          setResults(data.data);
        }
      } catch (err) {
        console.error('Search API failure:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [query, selectedCategory, sortBy, maxDistance, coordinates, city]);

  return (
    <div className="space-y-6">
      
      {/* Top Controls & Statistics */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white">
            {query ? `Search results for "${query}"` : 'Compare Local Prices'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Found {results.length} offers matching your criteria in <span className="font-semibold text-slate-600 dark:text-slate-200 capitalize">{city}</span>
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'list'
                ? 'bg-white dark:bg-slate-900 text-primary-500 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-250'
            }`}
          >
            <List size={14} />
            <span>List View</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'map'
                ? 'bg-white dark:bg-slate-900 text-primary-500 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-250'
            }`}
          >
            <MapIcon size={14} />
            <span>Map Directions</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Sidebar Filters */}
        <aside className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <SlidersHorizontal size={18} className="text-primary-500" />
            <h2 className="font-bold text-sm uppercase tracking-wider text-slate-400">Filters & Sort</h2>
          </div>

          {/* Sort By */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
            >
              <option value="price">Cheapest Price</option>
              <option value="distance">Nearest Distance</option>
              <option value="rating">Highest Shop Rating</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Distance Filter */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
              <span>Max Distance</span>
              <span className="text-primary-500 font-bold">{maxDistance} km</span>
            </div>
            <input
              type="range"
              min="1"
              max="3000"
              value={maxDistance}
              onChange={(e) => setMaxDistance(parseInt(e.target.value))}
              className="w-full accent-primary-500 cursor-pointer"
            />
          </div>

        </aside>

        {/* Results Pane */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-primary-500" size={40} />
            </div>
          ) : results.length > 0 ? (
            viewMode === 'list' ? (
              // List View of Products
              <div className="space-y-4">
                {results.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row items-center gap-6 shadow-sm hover:shadow-md hover:border-primary-500/25 transition-all"
                  >
                    {/* Product Image */}
                    <div className="w-24 h-24 shrink-0 bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden relative border border-slate-100 dark:border-slate-800">
                      {item.product.image ? (
                        <img 
                          src={item.product.image} 
                          alt={item.product.productName} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs font-bold uppercase text-slate-400">
                          {item.product.productName.charAt(0)}
                        </div>
                      )}
                      
                      {/* Out of Stock badge */}
                      {item.stock === 0 && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-[10px] text-white font-extrabold uppercase">
                          Out Of Stock
                        </div>
                      )}
                    </div>

                    {/* Product & Store Metadata */}
                    <div className="flex-grow text-center md:text-left space-y-2">
                      <div>
                        <span className="text-[10px] bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 px-2 py-0.5 rounded-full font-bold uppercase">
                          {item.product.brand}
                        </span>
                        <h3 className="font-extrabold text-slate-800 dark:text-white text-lg mt-1">
                          {item.product.productName}
                        </h3>
                      </div>

                      <div className="flex flex-wrap justify-center md:justify-start items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <Link 
                          to={`/shop/${item.shop._id}`} 
                          className="font-bold text-slate-700 hover:text-primary-500 dark:text-slate-350 dark:hover:text-primary-400 flex items-center gap-1"
                        >
                          <span>Store: {item.shop.shopName}</span>
                        </Link>
                        
                        <div className="flex items-center gap-1 text-yellow-600 font-semibold">
                          <Star size={12} fill="currentColor" />
                          <span>{item.shop.rating}</span>
                        </div>
                        
                        {item.distance && (
                          <div className="flex items-center gap-1 text-slate-400">
                            <MapPin size={12} />
                            <span>{item.distance.toFixed(2)} km away</span>
                          </div>
                        )}
                      </div>

                      {/* Display Store Offer if available */}
                      {item.offer && (
                        <div className="w-fit mx-auto md:mx-0 flex items-center gap-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 px-2 py-0.5 rounded-lg text-xs font-bold border border-emerald-500/10">
                          <Percent size={10} />
                          <span>Promo: {item.offer.title}</span>
                        </div>
                      )}
                    </div>

                    {/* Pricing & Directions Call to Action */}
                    <div className="w-full md:w-auto shrink-0 flex md:flex-col items-center justify-between md:justify-center border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-4 md:pt-0 md:pl-6 gap-3">
                      <div className="text-left md:text-center">
                        <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                          Price Nearby
                        </div>
                        <div className="text-3xl font-extrabold text-primary-500">
                          ₹{item.price}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {item.stock > 0 ? `In Stock: ${item.stock}` : 'Out of Stock'}
                        </div>
                      </div>

                      <Link
                        to={`/shop/${item.shop._id}`}
                        className="bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-colors"
                      >
                        View Shop Details
                      </Link>
                    </div>

                  </div>
                ))}
              </div>
            ) : (
              // Map View
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-[500px]">
                <Map userLocation={coordinates} shops={results} />
              </div>
            )
          ) : (
            // No matches found
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-16 text-center space-y-4 shadow-sm">
              <AlertCircle className="mx-auto text-slate-300 dark:text-slate-700" size={64} />
              <h3 className="text-xl font-bold text-slate-700 dark:text-slate-350">
                No matching prices found
              </h3>
              <p className="text-sm text-slate-400 max-w-sm mx-auto">
                We couldn't find any verified local shops selling this product in <span className="font-semibold text-slate-500 capitalize">{city}</span>. Try adjusting your search term or distance filters!
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default SearchResults;
