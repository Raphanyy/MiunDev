import { useState, useEffect, useCallback } from 'react';
import { LocationData } from '@/lib/types';

interface SmartLocationState {
  currentLocation: LocationData | null;
  manualLocation: LocationData | null;
  isUsingGPS: boolean;
  isLoading: boolean;
  error: string | null;
  hasPermission: boolean;
}

export function useSmartLocation() {
  const [state, setState] = useState<SmartLocationState>({
    currentLocation: null,
    manualLocation: null,
    isUsingGPS: false,
    isLoading: false,
    error: null,
    hasPermission: false,
  });

  // Get GPS location
  const requestGPSLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        error: 'Geolocalização não é suportada neste navegador',
        isLoading: false,
      }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000, // 5 minutes
        });
      });

      // Convert GPS coordinates to readable location
      const locationData = await reverseGeocode(
        position.coords.latitude,
        position.coords.longitude
      );

      setState(prev => ({
        ...prev,
        currentLocation: locationData,
        isUsingGPS: true,
        isLoading: false,
        hasPermission: true,
        error: null,
      }));

      // Store in localStorage for future use
      localStorage.setItem('lastKnownLocation', JSON.stringify(locationData));
      
    } catch (error: any) {
      let errorMessage = 'Erro ao obter localização';
      if (error.code === 1) {
        errorMessage = 'Permissão de localização negada';
      } else if (error.code === 2) {
        errorMessage = 'Localização indisponível';
      } else if (error.code === 3) {
        errorMessage = 'Tempo limite para obter localização';
      }

      setState(prev => ({
        ...prev,
        error: errorMessage,
        isLoading: false,
        hasPermission: error.code !== 1,
      }));

      // Try to use last known location
      tryLastKnownLocation();
    }
  }, []);

  // Reverse geocoding to convert GPS to address
  const reverseGeocode = async (lat: number, lng: number): Promise<LocationData> => {
    // For now, we'll use a simple approach with Brazilian location patterns
    // In production, you'd integrate with a proper geocoding service like Google Maps or OpenCage
    
    // Mock implementation - in real app, call a geocoding API
    const mockData: LocationData = {
      latitude: lat,
      longitude: lng,
      neighborhood: 'Centro', // This would come from API
      city: 'Rio de Janeiro',
      state: 'RJ',
      formatted: 'Centro, Rio de Janeiro, RJ'
    };

    return mockData;
  };

  // Try to use last known location
  const tryLastKnownLocation = useCallback(() => {
    const lastLocation = localStorage.getItem('lastKnownLocation');
    if (lastLocation) {
      try {
        const locationData = JSON.parse(lastLocation);
        setState(prev => ({
          ...prev,
          currentLocation: locationData,
          isUsingGPS: false,
          error: null,
        }));
      } catch (error) {
        console.error('Error parsing last known location:', error);
      }
    }
  }, []);

  // Set manual location
  const setManualLocation = useCallback((location: LocationData) => {
    setState(prev => ({
      ...prev,
      manualLocation: location,
      isUsingGPS: false,
      error: null,
    }));

    // Store manual location preference
    localStorage.setItem('manualLocation', JSON.stringify(location));
  }, []);

  // Get effective location (manual takes priority over GPS)
  const getEffectiveLocation = useCallback((): LocationData | null => {
    return state.manualLocation || state.currentLocation;
  }, [state.manualLocation, state.currentLocation]);

  // Clear manual location and revert to GPS/last known
  const clearManualLocation = useCallback(() => {
    setState(prev => ({ ...prev, manualLocation: null }));
    localStorage.removeItem('manualLocation');
  }, []);

  // Auto-detect location on first load
  useEffect(() => {
    // Check for stored manual location first
    const manualLocation = localStorage.getItem('manualLocation');
    if (manualLocation) {
      try {
        const locationData = JSON.parse(manualLocation);
        setState(prev => ({ ...prev, manualLocation: locationData }));
        return;
      } catch (error) {
        console.error('Error parsing manual location:', error);
      }
    }

    // Try GPS location if no manual location
    const hasRequestedGPS = localStorage.getItem('hasRequestedGPS');
    if (!hasRequestedGPS) {
      requestGPSLocation();
      localStorage.setItem('hasRequestedGPS', 'true');
    } else {
      // Use last known location
      tryLastKnownLocation();
    }
  }, [requestGPSLocation, tryLastKnownLocation]);

  return {
    ...state,
    effectiveLocation: getEffectiveLocation(),
    requestGPSLocation,
    setManualLocation,
    clearManualLocation,
    isLocationSet: !!(state.manualLocation || state.currentLocation),
  };
}