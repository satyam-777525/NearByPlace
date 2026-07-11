import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Phone, MapPin, Store } from 'lucide-react';

// Custom icons using CDN markers to avoid Vite asset resolution issues
const customerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const shopIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to dynamically re-center map when user coordinates update
const ChangeView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center[0] && center[1]) {
      map.setView(center, map.getZoom());
    }
  }, [center]);
  return null;
};

const Map = ({ userLocation, shops = [], activeShopId = null }) => {
  const defaultCenter = [userLocation.latitude || 28.5920, userLocation.longitude || 77.0550];

  return (
    <div className="w-full h-full min-h-[350px] relative border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
      <MapContainer 
        center={defaultCenter} 
        zoom={14} 
        scrollWheelZoom={true}
        className="custom-popup"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Recenter Component */}
        <ChangeView center={defaultCenter} />

        {/* User Location Marker */}
        <Marker position={defaultCenter} icon={customerIcon}>
          <Popup>
            <div className="p-2 text-center">
              <p className="font-bold text-slate-800">Your Location</p>
              <p className="text-xs text-slate-400">Centered search point</p>
            </div>
          </Popup>
        </Marker>

        {/* Shop Markers */}
        {shops.map((item) => {
          // Shops can be direct shop object (e.g. on shop details page) or nested in comparison data (search results page)
          const shop = item.shop || item;
          const price = item.price; // Defined if on search results page

          if (!shop.location || !shop.location.coordinates) return null;
          
          const position = [
            shop.location.coordinates[1], // Latitude is index 1
            shop.location.coordinates[0]  // Longitude is index 0
          ];

          const isActive = shop._id === activeShopId;

          return (
            <Marker 
              key={shop._id} 
              position={position} 
              icon={shopIcon}
            >
              <Popup>
                <div className="p-3 w-full bg-white dark:bg-slate-900">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1.5 mb-1.5">
                    <Store size={14} className="text-primary-500" />
                    <span className="truncate">{shop.shopName}</span>
                  </div>
                  
                  {price !== undefined && (
                    <div className="text-sm font-semibold text-primary-500 mb-1.5">
                      Product Price: <span className="text-base font-bold text-primary-600">₹{price}</span>
                    </div>
                  )}

                  <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-start gap-1">
                      <MapPin size={12} className="mt-0.5 text-slate-400 shrink-0" />
                      <span>{shop.address}</span>
                    </div>
                    {shop.phone && (
                      <div className="flex items-center gap-1">
                        <Phone size={12} className="text-slate-400 shrink-0" />
                        <span>{shop.phone}</span>
                      </div>
                    )}
                    {item.distance !== undefined && (
                      <div className="text-slate-400 pt-1 font-medium">
                        Distance: {parseFloat(item.distance).toFixed(2)} km
                      </div>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default Map;
