import React, { createContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  // Default centered around Dwarka, Delhi matching the mock seed data
  const [coordinates, setCoordinates] = useState({
    latitude: 28.5920,
    longitude: 77.0550,
  });
  const [city, setCity] = useState('delhi');
  const [permission, setPermission] = useState('prompt');

  const updateLocation = (lat, lng) => {
    setCoordinates({ latitude: lat, longitude: lng });
  };

  // Reverse Geocoding via free OpenStreetMap Nominatim API to get exact city name
  const getCityNameFromCoords = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`,
        {
          headers: {
            'Accept-Language': 'en',
            'User-Agent': 'NearByPrice-App', // OpenStreetMap requires User-Agent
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

  const requestBrowserLocation = (showToast = false) => {
    if (!navigator.geolocation) {
      if (showToast) toast.error('Geolocation is not supported by your browser');
      setPermission('denied');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setCoordinates({ latitude: lat, longitude: lng });
        
        // Retrieve and set the actual current city name
        const actualCity = await getCityNameFromCoords(lat, lng);
        setCity(actualCity);
        
        setPermission('granted');
        if (showToast) {
          toast.success(`Location updated! City detected: ${actualCity.toUpperCase()}`);
        }
      },
      (error) => {
        console.warn('Geolocation permission error:', error.message);
        setPermission('denied');
        if (showToast) {
          toast.error('Could not retrieve GPS location. Please choose city manually.');
        }
      }
    );
  };

  const changeCity = (newCity) => {
    setCity(newCity);
    const cityCoordinates = {
      delhi: { latitude: 28.5920, longitude: 77.0550 }, // Dwarka center for Delhi
      mumbai: { latitude: 19.0760, longitude: 72.8777 },
      bangalore: { latitude: 12.9716, longitude: 77.5946 },
      pune: { latitude: 18.5204, longitude: 73.8567 },
      kolkata: { latitude: 22.5726, longitude: 88.3639 },
      chennai: { latitude: 13.0827, longitude: 80.2707 },
    };
    if (cityCoordinates[newCity.toLowerCase()]) {
      setCoordinates(cityCoordinates[newCity.toLowerCase()]);
      toast.success(`City switched to ${newCity}! Search coordinates re-centered.`);
    }
  };

  useEffect(() => {
    // Geolocation prompts disabled on initial load to prevent annoying popups
  }, []);

  return (
    <LocationContext.Provider
      value={{
        coordinates,
        city,
        setCity: changeCity,
        permission,
        requestBrowserLocation,
        updateLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};
