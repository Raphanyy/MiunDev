import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Filter, RefreshCw, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { BusinessCard } from '@/components/business-card';
import { AdvancedSearchFilters, BusinessWithDistance } from '@/lib/types';
import { usePreciseLocation } from '@/hooks/use-precise-location';

interface RealTimeSearchProps {
  onResultsChange?: (results: BusinessWithDistance[]) => void;
  initialFilters?: Partial<AdvancedSearchFilters>;
  autoRefresh?: boolean;
  refreshInterval?: number; // in seconds
}

export function RealTimeSearch({
  onResultsChange,
  initialFilters = {},
  autoRefresh = true,
  refreshInterval = 30,
}: RealTimeSearchProps) {
  const {
    location: userLocation,
    isLoading: isLocationLoading,
    error: locationError,
    hasPermission,
    accuracy,
    lastUpdated,
    requestLocation,
    refreshLocation,
  } = usePreciseLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<AdvancedSearchFilters & { query?: string }>({
    location: userLocation || undefined,
    radius: 10,
    sortBy: 'distance',
    sortOrder: 'asc',
    ...initialFilters,
  });

  const [lastSearchTime, setLastSearchTime] = useState<Date | null>(null);
  const autoRefreshTimer = useRef<NodeJS.Timeout | null>(null);

  // Update filters when location changes
  useEffect(() => {
    if (userLocation) {
      setFilters(prev => ({ ...prev, location: userLocation }));
    }
  }, [userLocation]);

  // Build query parameters for API
  const buildQueryParams = useCallback((searchFilters: typeof filters) => {
    const params = new URLSearchParams();
    
    if (searchFilters.query) params.append('q', searchFilters.query);
    if (searchFilters.categories?.length) params.append('categories', searchFilters.categories.join(','));
    if (searchFilters.minRating) params.append('minRating', searchFilters.minRating.toString());
    if (searchFilters.priceRange) params.append('priceRange', searchFilters.priceRange);
    if (searchFilters.openNow) params.append('openNow', 'true');
    if (searchFilters.verified) params.append('verified', 'true');
    if (searchFilters.hasPhotos) params.append('hasPhotos', 'true');
    if (searchFilters.amenities?.length) params.append('amenities', searchFilters.amenities.join(','));
    if (searchFilters.sortBy) params.append('sortBy', searchFilters.sortBy);
    if (searchFilters.sortOrder) params.append('sortOrder', searchFilters.sortOrder);
    
    // Location and precision parameters
    if (searchFilters.location) {
      if (searchFilters.location.latitude) params.append('latitude', searchFilters.location.latitude.toString());
      if (searchFilters.location.longitude) params.append('longitude', searchFilters.location.longitude.toString());
      if (searchFilters.location.neighborhood) params.append('neighborhood', searchFilters.location.neighborhood);
      if (searchFilters.location.city) params.append('city', searchFilters.location.city);
      if (searchFilters.location.state) params.append('state', searchFilters.location.state);
    }
    if (searchFilters.radius) params.append('radius', searchFilters.radius.toString());
    
    // Precision and freshness
    if (accuracy) params.append('locationAccuracy', accuracy.toString());
    params.append('strictLocation', 'true'); // Enable strict geographic filtering
    params.append('realTimeMode', 'true'); // Request real-time data
    
    // User context for personalization
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const tokenPayload = JSON.parse(atob(token.split('.')[1]));
        params.append('userId', tokenPayload.userId.toString());
      } catch (error) {
        console.warn('Failed to parse auth token:', error);
      }
    }
    
    return params.toString();
  }, [accuracy]);

  // Real-time search query
  const queryKey = ['businesses', 'real-time-search', buildQueryParams(filters)];
  
  const {
    data: searchResults,
    isLoading,
    error: searchError,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await fetch(`/api/businesses/search?${buildQueryParams(filters)}`);
      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`);
      }
      const data = await response.json();
      setLastSearchTime(new Date());
      return data;
    },
    enabled: !!(userLocation || filters.query || filters.categories?.length),
    refetchOnWindowFocus: true,
    refetchInterval: autoRefresh ? refreshInterval * 1000 : false,
    staleTime: 10000, // Consider data stale after 10 seconds
  });

  // Handle search results
  const businesses: BusinessWithDistance[] = searchResults?.businesses || [];
  
  useEffect(() => {
    if (onResultsChange && businesses) {
      onResultsChange(businesses);
    }
  }, [businesses, onResultsChange]);

  // Auto-refresh functionality
  useEffect(() => {
    if (autoRefresh && !autoRefreshTimer.current) {
      autoRefreshTimer.current = setInterval(() => {
        refetch();
      }, refreshInterval * 1000);
    }

    return () => {
      if (autoRefreshTimer.current) {
        clearInterval(autoRefreshTimer.current);
        autoRefreshTimer.current = null;
      }
    };
  }, [autoRefresh, refreshInterval, refetch]);

  // Manual search handler
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setFilters(prev => ({ ...prev, query: query || undefined }));
  }, []);

  // Location refresh handler
  const handleLocationRefresh = useCallback(async () => {
    await refreshLocation();
    refetch();
  }, [refreshLocation, refetch]);

  // Manual data refresh
  const handleDataRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  // Check if results are outdated
  const isDataStale = lastSearchTime && (Date.now() - lastSearchTime.getTime()) > 60000; // 1 minute

  return (
    <div className="space-y-6">
      {/* Search Controls */}
      <div className="bg-miun-card rounded-lg p-4 border border-miun-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-miun-text-secondary w-4 h-4" />
            <Input
              placeholder="Buscar negócios em tempo real..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
              className="pl-10 bg-miun-bg border-miun-border text-white placeholder-miun-text-secondary"
            />
          </div>
          <Button onClick={() => handleSearch(searchQuery)} className="bg-orange-500 hover:bg-orange-600">
            <Search className="w-4 h-4" />
          </Button>
        </div>

        {/* Location Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-miun-text-secondary" />
            {isLocationLoading ? (
              <span className="text-miun-text-secondary text-sm">Obtendo localização...</span>
            ) : userLocation ? (
              <div className="text-sm">
                <span className="text-white">{userLocation.formatted}</span>
                {accuracy && (
                  <Badge variant="outline" className="ml-2 text-xs">
                    ±{Math.round(accuracy)}m
                  </Badge>
                )}
              </div>
            ) : (
              <span className="text-yellow-500 text-sm">Localização não disponível</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLocationRefresh}
              disabled={isLocationLoading}
              className="text-miun-text-secondary hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 ${isLocationLoading ? 'animate-spin' : ''}`} />
              <span className="ml-1 text-xs">GPS</span>
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDataRefresh}
              disabled={isLoading}
              className="text-miun-text-secondary hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="ml-1 text-xs">Dados</span>
            </Button>
          </div>
        </div>

        {/* Filters Status */}
        {filters.radius && (
          <div className="mt-2 text-sm text-miun-text-secondary">
            Raio de busca: {filters.radius}km
            {filters.categories?.length && ` • ${filters.categories.length} categoria${filters.categories.length > 1 ? 's' : ''}`}
          </div>
        )}

        {/* Data Freshness Indicator */}
        {lastSearchTime && (
          <div className="mt-2 flex items-center gap-2 text-xs">
            {isDataStale ? (
              <AlertTriangle className="w-3 h-3 text-yellow-500" />
            ) : (
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            )}
            <span className="text-miun-text-secondary">
              Última atualização: {lastSearchTime.toLocaleTimeString()}
              {autoRefresh && ` (próxima em ${refreshInterval}s)`}
            </span>
          </div>
        )}
      </div>

      {/* Results */}
      {locationError && !userLocation && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-400 mb-2">
            <AlertTriangle className="w-4 h-4" />
            <span className="font-medium">Erro de Localização</span>
          </div>
          <p className="text-red-300 text-sm mb-3">{locationError}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={requestLocation}
            className="border-red-500 text-red-400 hover:bg-red-500/10"
          >
            Tentar novamente
          </Button>
        </div>
      )}

      {searchError && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-400 mb-2">
            <AlertTriangle className="w-4 h-4" />
            <span className="font-medium">Erro na Busca</span>
          </div>
          <p className="text-red-300 text-sm mb-3">{searchError.message}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDataRefresh}
            className="border-red-500 text-red-400 hover:bg-red-500/10"
          >
            Tentar novamente
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-miun-text-secondary">Buscando negócios em tempo real...</p>
        </div>
      ) : businesses.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              {searchResults?.total || businesses.length} resultado{(searchResults?.total || businesses.length) !== 1 ? 's' : ''} encontrado{(searchResults?.total || businesses.length) !== 1 ? 's' : ''}
            </h3>
            {autoRefresh && (
              <Badge variant="outline" className="text-green-400 border-green-400">
                Ao vivo
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businesses.map((business) => (
              <BusinessCard
                key={business.id}
                business={business as any}
                showDistance={!!business.proximityScore}
                showFavorite={true}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-miun-border rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-miun-text-secondary" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Nenhum resultado</h3>
          <p className="text-miun-text-secondary mb-4">
            Nenhum negócio encontrado na área especificada.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              variant="outline"
              onClick={handleLocationRefresh}
              className="border-miun-border text-miun-text-secondary hover:border-orange-500 hover:text-orange-500"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar localização
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}