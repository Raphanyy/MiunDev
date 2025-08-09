import { useState, useEffect, useCallback } from 'react';
import { LocationData } from '@/lib/types';

interface PreciseLocationState {
  currentLocation: LocationData | null;
  isLoading: boolean;
  error: string | null;
  hasPermission: boolean;
  accuracy: number | null;
  lastUpdated: Date | null;
}

interface PreciseLocationHook {
  location: LocationData | null;
  isLoading: boolean;
  error: string | null;
  hasPermission: boolean;
  accuracy: number | null;
  lastUpdated: Date | null;
  requestLocation: () => Promise<void>;
  refreshLocation: () => Promise<void>;
  setManualLocation: (location: LocationData) => void;
  clearLocation: () => void;
}

// High accuracy GPS options
const GPS_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 60000, // 1 minute cache
};

export function usePreciseLocation(): PreciseLocationHook {
  const [state, setState] = useState<PreciseLocationState>({
    currentLocation: null,
    isLoading: false,
    error: null,
    hasPermission: false,
    accuracy: null,
    lastUpdated: null,
  });

  // Check if location services are available
  const isGeolocationAvailable = useCallback(() => {
    return 'geolocation' in navigator && navigator.geolocation;
  }, []);

  // Request precise GPS location
  const requestLocation = useCallback(async () => {
    if (!isGeolocationAvailable()) {
      setState(prev => ({
        ...prev,
        error: 'Geolocalização não suportada neste navegador',
        hasPermission: false,
      }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, GPS_OPTIONS);
      });

      // Convert coordinates to readable location with higher precision
      const locationData = await reverseGeocodeWithPrecision(
        position.coords.latitude,
        position.coords.longitude,
        position.coords.accuracy
      );

      setState(prev => ({
        ...prev,
        currentLocation: locationData,
        isLoading: false,
        hasPermission: true,
        error: null,
        accuracy: position.coords.accuracy,
        lastUpdated: new Date(),
      }));

      // Store in localStorage with timestamp
      localStorage.setItem('preciseLocation', JSON.stringify({
        ...locationData,
        timestamp: new Date().getTime(),
        accuracy: position.coords.accuracy,
      }));

    } catch (error: any) {
      let errorMessage = 'Erro ao obter localização precisa';
      
      if (error.code === 1) {
        errorMessage = 'Permissão de localização negada. Ative a localização nas configurações.';
      } else if (error.code === 2) {
        errorMessage = 'Localização indisponível. Verifique sua conexão.';
      } else if (error.code === 3) {
        errorMessage = 'Tempo limite excedido. Tente novamente.';
      }

      setState(prev => ({
        ...prev,
        error: errorMessage,
        isLoading: false,
        hasPermission: error.code !== 1,
      }));
    }
  }, [isGeolocationAvailable]);

  // Refresh location (force new GPS reading)
  const refreshLocation = useCallback(async () => {
    localStorage.removeItem('preciseLocation');
    await requestLocation();
  }, [requestLocation]);

  // Set manual location (for user input)
  const setManualLocation = useCallback((location: LocationData) => {
    setState(prev => ({
      ...prev,
      currentLocation: location,
      error: null,
      lastUpdated: new Date(),
      accuracy: null, // Manual locations don't have GPS accuracy
    }));

    localStorage.setItem('preciseLocation', JSON.stringify({
      ...location,
      timestamp: new Date().getTime(),
      manual: true,
    }));
  }, []);

  // Clear location
  const clearLocation = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentLocation: null,
      error: null,
      accuracy: null,
      lastUpdated: null,
    }));
    localStorage.removeItem('preciseLocation');
  }, []);

  // Enhanced reverse geocoding with precision
  const reverseGeocodeWithPrecision = async (
    lat: number, 
    lng: number, 
    accuracy: number
  ): Promise<LocationData> => {
    // In production, integrate with a real geocoding service
    // For now, return enhanced mock data with Brazilian patterns
    
    // Determine precision based on GPS accuracy
    const precisionLevel = accuracy < 50 ? 'high' : accuracy < 100 ? 'medium' : 'low';
    
    // Mock data with Brazilian location patterns
    const neighborhoods = ['Centro', 'Copacabana', 'Ipanema', 'Barra da Tijuca', 'Botafogo'];
    const neighborhood = neighborhoods[Math.floor(Math.random() * neighborhoods.length)];
    
    return {
      latitude: lat,
      longitude: lng,
      neighborhood,
      city: 'Rio de Janeiro',
      state: 'RJ',
      formatted: `${neighborhood}, Rio de Janeiro, RJ`,
    };
  };

  // Load cached location on mount
  useEffect(() => {
    const loadCachedLocation = () => {
      const cached = localStorage.getItem('preciseLocation');
      if (cached) {
        try {
          const data = JSON.parse(cached);
          const age = Date.now() - data.timestamp;
          
          // Use cached location if less than 5 minutes old
          if (age < 300000) {
            setState(prev => ({
              ...prev,
              currentLocation: data,
              accuracy: data.accuracy || null,
              lastUpdated: new Date(data.timestamp),
              hasPermission: true,
            }));
            return;
          }
        } catch (error) {
          console.warn('Failed to load cached location:', error);
        }
      }
      
      // No valid cached location, request new one
      requestLocation();
    };

    loadCachedLocation();
  }, []);

  return {
    location: state.currentLocation,
    isLoading: state.isLoading,
    error: state.error,
    hasPermission: state.hasPermission,
    accuracy: state.accuracy,
    lastUpdated: state.lastUpdated,
    requestLocation,
    refreshLocation,
    setManualLocation,
    clearLocation,
  };
}