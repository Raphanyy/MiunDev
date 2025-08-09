import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BusinessCard } from '@/components/business-card';
import { SmartFilters } from '@/components/smart-filters';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { AdvancedSearchFilters, BusinessWithDistance } from '@/lib/types';
import { useSmartLocation } from '@/hooks/use-smart-location';
import { useIsMobile } from '@/hooks/use-mobile';

export default function SmartSearch() {
  const isMobile = useIsMobile();
  const { effectiveLocation } = useSmartLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<AdvancedSearchFilters & { query?: string; page?: number; limit?: number }>({
    location: effectiveLocation || undefined,
    sortBy: 'distance',
    sortOrder: 'asc',
  });

  // Update filters when location changes
  useEffect(() => {
    if (effectiveLocation) {
      setFilters(prev => ({ ...prev, location: effectiveLocation }));
    }
  }, [effectiveLocation]);

  // Build query string for API call
  const buildQueryString = (searchFilters: AdvancedSearchFilters & { query?: string; page?: number; limit?: number }) => {
    const params = new URLSearchParams();
    
    if (searchFilters.query) params.append('q', searchFilters.query);
    if (searchFilters.categories) params.append('categories', searchFilters.categories.join(','));
    if (searchFilters.subcategories) params.append('subcategories', searchFilters.subcategories.join(','));
    if (searchFilters.minRating) params.append('minRating', searchFilters.minRating.toString());
    if (searchFilters.minReviews) params.append('minReviews', searchFilters.minReviews.toString());
    if (searchFilters.priceRange) params.append('priceRange', searchFilters.priceRange);
    if (searchFilters.openNow) params.append('openNow', 'true');
    if (searchFilters.hasPhotos) params.append('hasPhotos', 'true');
    if (searchFilters.verified) params.append('verified', 'true');
    if (searchFilters.superhost) params.append('superhost', 'true');
    if (searchFilters.amenities) params.append('amenities', searchFilters.amenities.join(','));
    if (searchFilters.sortBy) params.append('sortBy', searchFilters.sortBy);
    if (searchFilters.sortOrder) params.append('sortOrder', searchFilters.sortOrder);
    
    // Location parameters
    if (searchFilters.location) {
      if (searchFilters.location.neighborhood) params.append('neighborhood', searchFilters.location.neighborhood);
      if (searchFilters.location.city) params.append('city', searchFilters.location.city);
      if (searchFilters.location.state) params.append('state', searchFilters.location.state);
      if (searchFilters.location.latitude) params.append('latitude', searchFilters.location.latitude.toString());
      if (searchFilters.location.longitude) params.append('longitude', searchFilters.location.longitude.toString());
    }
    if (searchFilters.radius) params.append('radius', searchFilters.radius.toString());
    
    // Pagination
    if (searchFilters.page) params.append('page', searchFilters.page.toString());
    if (searchFilters.limit) params.append('limit', searchFilters.limit.toString());
    
    // User context
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const tokenPayload = JSON.parse(atob(token.split('.')[1]));
        params.append('userId', tokenPayload.userId.toString());
      } catch (error) {
        console.error('Error parsing token:', error);
      }
    }
    
    return params.toString();
  };

  // Search query
  const queryString = buildQueryString(filters);
  
  const { data: searchResults, isLoading, error } = useQuery({
    queryKey: ['/api/businesses/search', queryString],
    queryFn: async () => {
      const response = await fetch(`/api/businesses/search?${queryString}`);
      if (!response.ok) throw new Error('Failed to search businesses');
      return response.json();
    },
    enabled: !!(filters.location || filters.query || filters.categories?.length),
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setFilters(prev => ({ ...prev, query: query || undefined }));
  };

  const handleFiltersChange = (newFilters: AdvancedSearchFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleLocationChange = (location: any) => {
    setFilters(prev => ({ ...prev, location }));
  };

  const getAppliedFiltersCount = () => {
    let count = 0;
    if (filters.categories?.length) count += filters.categories.length;
    if (filters.minRating && filters.minRating > 0) count++;
    if (filters.priceRange) count++;
    if (filters.openNow) count++;
    if (filters.verified) count++;
    if (filters.superhost) count++;
    if (filters.hasPhotos) count++;
    if (filters.amenities?.length) count += filters.amenities.length;
    return count;
  };

  const businesses: BusinessWithDistance[] = searchResults?.businesses || [];
  const hasResults = businesses.length > 0;
  const showNoResults = !isLoading && !hasResults && (filters.location || filters.query || filters.categories?.length);

  return (
    <div className="min-h-screen bg-miun-bg">
      {!isMobile && <Navbar />}

      {/* Search Header */}
      <div className="bg-miun-card border-b border-miun-border">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-miun-text-secondary w-4 h-4" />
              <Input
                placeholder="Buscar negócios, categorias, locais..."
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

          {/* Current Location Display */}
          {filters.location && (
            <div className="mt-3 flex items-center gap-2 text-sm text-miun-text-secondary">
              <MapPin className="w-4 h-4" />
              {filters.location.formatted || `${filters.location.city}, ${filters.location.state}`}
            </div>
          )}
        </div>
      </div>

      {/* Smart Filters */}
      <SmartFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onLocationChange={handleLocationChange}
        isOpen={isFiltersOpen}
        onToggle={() => setIsFiltersOpen(!isFiltersOpen)}
        appliedFiltersCount={getAppliedFiltersCount()}
      />

      {/* Results */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {isLoading && (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-miun-text-secondary">Buscando negócios...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-400 mb-2">Erro ao buscar negócios</p>
            <p className="text-miun-text-secondary text-sm">Tente novamente em alguns instantes</p>
          </div>
        )}

        {showNoResults && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-miun-border rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-miun-text-secondary" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Nenhum resultado encontrado</h3>
            <p className="text-miun-text-secondary mb-4">
              Tente ajustar seus filtros ou termos de busca
            </p>
            <Button
              variant="outline"
              onClick={() => setIsFiltersOpen(true)}
              className="border-orange-500 text-orange-500 hover:bg-orange-500/10"
            >
              <Filter className="w-4 h-4 mr-2" />
              Ajustar filtros
            </Button>
          </div>
        )}

        {hasResults && (
          <>
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  {searchResults.total} resultado{searchResults.total !== 1 ? 's' : ''} encontrado{searchResults.total !== 1 ? 's' : ''}
                </h2>
                {filters.location && (
                  <p className="text-miun-text-secondary text-sm">
                    em {filters.location.formatted || `${filters.location.city}, ${filters.location.state}`}
                  </p>
                )}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsFiltersOpen(true)}
                className="border-miun-border text-miun-text-secondary hover:border-orange-500 hover:text-orange-500"
              >
                <Filter className="w-4 h-4 mr-1" />
                Filtros
                {getAppliedFiltersCount() > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 text-xs bg-orange-500 text-white rounded">
                    {getAppliedFiltersCount()}
                  </span>
                )}
              </Button>
            </div>

            {/* Business Results Grid */}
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

            {/* Load More / Pagination */}
            {searchResults.hasMore && (
              <div className="text-center mt-8">
                <Button
                  onClick={() => {
                    const nextPage = (filters.page || 1) + 1;
                    setFilters(prev => ({ ...prev, page: nextPage }));
                  }}
                  variant="outline"
                  className="border-miun-border text-miun-text-secondary hover:border-orange-500 hover:text-orange-500"
                >
                  Ver mais resultados
                </Button>
              </div>
            )}
          </>
        )}

        {/* Getting Started Message */}
        {!filters.location && !filters.query && !filters.categories?.length && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Busca Inteligente</h3>
            <p className="text-miun-text-secondary mb-4 max-w-md mx-auto">
              Use nossa busca avançada para encontrar exatamente o que procura. 
              Filtre por localização, categoria, avaliação e muito mais.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => setIsFiltersOpen(true)}
                className="bg-orange-500 hover:bg-orange-600"
              >
                <Filter className="w-4 h-4 mr-2" />
                Abrir filtros
              </Button>
            </div>
          </div>
        )}
      </div>

      {isMobile && <BottomNavigation />}
    </div>
  );
}