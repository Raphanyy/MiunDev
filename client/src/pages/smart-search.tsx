import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BusinessCard } from '@/components/business-card';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { usePreciseLocation } from '@/hooks/use-precise-location';
import { useIsMobile } from '@/hooks/use-mobile';
import type { Business } from '@shared/schema';

export default function SmartSearch() {
  const isMobile = useIsMobile();
  const { 
    location: userLocation, 
    isLoading: isLocationLoading,
    error: locationError,
    hasPermission,
    requestLocation,
    refreshLocation
  } = usePreciseLocation();

  // Get URL search parameters
  const urlParams = new URLSearchParams(window.location.search);
  const queryParam = urlParams.get('q');
  const categoryParam = urlParams.get('category');
  const subcategoryParam = urlParams.get('subcategory');

  // Query for businesses based on search parameters or location
  const {
    data: searchResults,
    isLoading: isBusinessLoading,
    error: businessError,
    refetch
  } = useQuery({
    queryKey: ['businesses', 'search', queryParam, categoryParam, subcategoryParam, userLocation?.neighborhood, userLocation?.city, userLocation?.state],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      // Add search parameters
      if (queryParam) params.append('q', queryParam);
      if (categoryParam) params.append('category', categoryParam);
      if (subcategoryParam) params.append('subcategory', subcategoryParam);
      
      // Add location parameters
      if (userLocation) {
        if (userLocation.neighborhood) params.append('neighborhood', userLocation.neighborhood);
        if (userLocation.city) params.append('city', userLocation.city);
        if (userLocation.state) params.append('state', userLocation.state);
      }

      // Add user ID for personalization
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          const tokenPayload = JSON.parse(atob(token.split('.')[1]));
          params.append('userId', tokenPayload.userId.toString());
        } catch (error) {
          console.error('Error parsing token:', error);
        }
      }

      const endpoint = params.toString() ? `/api/businesses/search?${params}` : '/api/businesses/nearby';
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error('Failed to fetch businesses');
      }
      const data = await response.json();
      return data.businesses || data; // Handle both formats
    },
    enabled: !!(queryParam || categoryParam || subcategoryParam || userLocation),
    refetchOnWindowFocus: false,
    staleTime: 300000, // 5 minutes
  });

  const businesses: Business[] = searchResults || [];
  const hasResults = businesses.length > 0;
  const isLoading = isLocationLoading || isBusinessLoading;

  return (
    <div className="min-h-screen bg-miun-bg">
      {!isMobile && <Navbar />}

      {/* Location Status Header - Only show when location is available */}
      {userLocation && (
        <div className="bg-miun-card border-b border-miun-border">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-center gap-2 text-sm">
              <MapPin className="w-4 h-4 text-green-400" />
              <span className="text-white font-medium">
                {userLocation.formatted || `${userLocation.city}, ${userLocation.state}`}
              </span>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse ml-2"></div>
              <Button
                variant="ghost"
                size="sm"
                onClick={refreshLocation}
                disabled={isLocationLoading}
                className="ml-4 text-miun-text-secondary hover:text-white"
              >
                <RefreshCw className={`w-3 h-3 ${isLocationLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Location Request */}
        {!userLocation && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Descubra negócios ao seu redor</h3>
            <p className="text-miun-text-secondary mb-6 max-w-md mx-auto">
              Para mostrar os melhores negócios próximos a você, precisamos acessar sua localização.
            </p>
            <Button
              onClick={requestLocation}
              disabled={isLocationLoading}
              className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-medium px-8 py-3 rounded-full"
            >
              {isLocationLoading ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  Obtendo localização...
                </>
              ) : (
                <>
                  <MapPin className="w-4 h-4 mr-2" />
                  Obter Localização
                </>
              )}
            </Button>
            {locationError && (
              <p className="text-red-400 text-sm mt-4 max-w-md mx-auto">
                {locationError}
              </p>
            )}
          </div>
        )}

        {/* Loading State */}
        {isLoading && userLocation && (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-miun-text-secondary">Buscando negócios próximos...</p>
          </div>
        )}

        {/* Error State */}
        {businessError && (
          <div className="text-center py-12">
            <p className="text-red-400 mb-2">Erro ao buscar negócios</p>
            <p className="text-miun-text-secondary text-sm mb-4">Tente novamente em alguns instantes</p>
            <Button
              onClick={() => refetch()}
              variant="outline"
              className="border-miun-border text-miun-text-secondary hover:border-orange-500 hover:text-orange-500"
            >
              Tentar novamente
            </Button>
          </div>
        )}

        {/* Results */}
        {!isLoading && hasResults && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">
                {businesses.length} negócio{businesses.length !== 1 ? 's' : ''} próximo{businesses.length !== 1 ? 's' : ''} a você
              </h2>
              <Button
                onClick={() => refetch()}
                variant="ghost"
                size="sm"
                className="text-miun-text-secondary hover:text-white"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Atualizar
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {businesses.map((business) => (
                <BusinessCard
                  key={business.id}
                  business={business}
                  showFavorite={true}
                />
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {!isLoading && !hasResults && userLocation && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-miun-border rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-miun-text-secondary" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Nenhum negócio encontrado</h3>
            <p className="text-miun-text-secondary mb-4">
              Não encontramos negócios cadastrados na sua região no momento.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={refreshLocation}
                variant="outline"
                className="border-miun-border text-miun-text-secondary hover:border-orange-500 hover:text-orange-500"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Atualizar localização
              </Button>
            </div>
          </div>
        )}
      </div>

      {isMobile && <BottomNavigation />}
    </div>
  );
}