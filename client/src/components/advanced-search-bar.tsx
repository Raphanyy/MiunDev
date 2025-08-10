import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Filter, X, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDebounce } from '../hooks/use-debounce';
import type { Business, Category } from '@shared/schema';

interface SearchFilters {
  city?: string;
  category?: string;
  amenities?: string[];
}

interface AdvancedSearchBarProps {
  onResults: (businesses: Business[]) => void;
  onLoading: (loading: boolean) => void;
  userLocation?: {
    neighborhood?: string;
    city?: string;
    state?: string;
  };
}

// All 16 amenities available in the system (based on the image provided)
const commonAmenities = [
  'Wi-Fi gratuito',
  'Ar condicionado', 
  'Estacionamento',
  'Acessibilidade',
  'Pet friendly',
  'Delivery',
  'Cartão de crédito',
  'Ambiente climatizado',
  'Música ao vivo',
  'TV',
  'Banheiro',
  'Área externa',
  'Área fumante',
  'Playground',
  'Área VIP',
  'Serviço de mesa'
];

// Additional searchable terms that map to existing amenities via synonyms
const searchableAmenities = [
  // All existing amenities (exact names from database)
  ...commonAmenities,
  
  // Common search terms that map to existing amenities
  'Wi-Fi',
  'Internet',
  'Aceita Cartão',
  'Cartão',
  'Crédito',
  'Climatizado',
  'Ar condicionado',
  'Televisão',
  'Fumante',
  'Garçom',
  'Atendimento',
  'Animais',
  'Pets',
  'Mesa',
  'Música',
  'Show'
];

export function AdvancedSearchBar({ onResults, onLoading, userLocation }: AdvancedSearchBarProps) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [searchResults, setSearchResults] = useState<Business[]>([]);
  
  const debouncedQuery = useDebounce(query, 300);

  // Fetch categories for filter
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  // Fetch cities from businesses
  const { data: cities = [] } = useQuery<string[]>({
    queryKey: ['/api/businesses/cities'],
    queryFn: async () => {
      const response = await fetch('/api/businesses/cities');
      if (!response.ok) throw new Error('Failed to fetch cities');
      return response.json();
    },
  });

  // Smart detection of search type - memoized for performance
  const detectSearchType = useCallback((searchQuery: string) => {
    const query = searchQuery.toLowerCase().trim();
    
    // Check if it's a category
    const category = categories.find(cat => 
      cat.name.toLowerCase().includes(query) || 
      cat.slug.toLowerCase().includes(query)
    );

    // Check if it's an amenity (exact match or synonym)
    const amenity = searchableAmenities.find(amenity => {
      const normalizedAmenity = amenity.toLowerCase();
      const normalizedQuery = query;
      
      // Exact match or contains
      return normalizedAmenity === normalizedQuery || 
             normalizedAmenity.includes(normalizedQuery) ||
             normalizedQuery.includes(normalizedAmenity);
    });

    // Check if it's a city
    const city = cities.find(c => c.toLowerCase().includes(query));
    
    // Map synonym to actual database amenity
    const getActualAmenity = (searchTerm: string): string | null => {
      const synonymMap: Record<string, string> = {
        // Wi-Fi variations
        'wi-fi': 'Wi-Fi gratuito',
        'internet': 'Wi-Fi gratuito',
        'wifi': 'Wi-Fi gratuito',
        
        // Payment variations  
        'aceita cartão': 'Cartão de crédito',
        'cartão': 'Cartão de crédito',
        'crédito': 'Cartão de crédito',
        'aceita cartao': 'Cartão de crédito',
        
        // Climate variations
        'ar condicionado': 'Ar condicionado',
        'climatizado': 'Ambiente climatizado',
        'clima': 'Ambiente climatizado',
        
        // TV variations
        'televisão': 'TV',
        'televisao': 'TV',
        
        // Smoking variations
        'fumante': 'Área fumante',
        'fumar': 'Área fumante',
        
        // Service variations
        'garçom': 'Serviço de mesa',
        'atendimento': 'Serviço de mesa',
        'mesa': 'Serviço de mesa',
        
        // Pet variations
        'pet': 'Pet friendly',
        'animais': 'Pet friendly',
        'pets': 'Pet friendly',
        'animal': 'Pet friendly',
        
        // Parking variations
        'vaga': 'Estacionamento',
        'parking': 'Estacionamento',
        
        // Music variations
        'musica': 'Música ao vivo',
        'música': 'Música ao vivo',
        'show': 'Música ao vivo',
        'ao vivo': 'Música ao vivo',
        
        // External area variations
        'externa': 'Área externa',
        'terraço': 'Área externa',
        'jardim': 'Área externa'
      };
      
      // Check if it's a direct synonym
      const directMatch = synonymMap[searchTerm.toLowerCase()];
      if (directMatch) return directMatch;
      
      // Check if it's already an exact database amenity
      const exactMatch = commonAmenities.find(a => a.toLowerCase() === searchTerm.toLowerCase());
      if (exactMatch) return exactMatch;
      
      return null;
    };
    
    // Get the actual amenity for the query
    const actualAmenity = amenity ? getActualAmenity(amenity) : null;
    
    return { category, city, amenity: actualAmenity };
  }, [categories, cities]);

  // Perform search
  const performSearch = async (searchQuery: string, currentFilters: SearchFilters) => {
    if (!searchQuery.trim() && Object.keys(currentFilters).length === 0) {
      setSearchResults([]);
      onResults([]);
      return;
    }

    onLoading(true);
    
    try {
      const params = new URLSearchParams();
      
      // Smart detection and automatic filtering
      if (searchQuery.trim()) {
        const { category, city, amenity } = detectSearchType(searchQuery);
        
        // Auto-apply detected filters if not manually set
        if (category && !currentFilters.category) {
          setFilters(prev => ({ ...prev, category: category.slug }));
          currentFilters.category = category.slug;
        }
        if (city && !currentFilters.city) {
          setFilters(prev => ({ ...prev, city: city }));
          currentFilters.city = city;
        }
        if (amenity && !currentFilters.amenities?.includes(amenity)) {
          const newAmenities = [...(currentFilters.amenities || []), amenity];
          setFilters(prev => ({ ...prev, amenities: newAmenities }));
          currentFilters.amenities = newAmenities;
        }
        
        params.append('q', searchQuery);
      }
      
      // Add filters
      if (currentFilters.city) params.append('city', currentFilters.city);
      if (currentFilters.category) params.append('category', currentFilters.category);
      if (currentFilters.amenities?.length) {
        params.append('amenities', currentFilters.amenities.join(','));
      }
      
      // Add user location for proximity
      if (userLocation?.neighborhood) params.append('neighborhood', userLocation.neighborhood);
      if (userLocation?.city) params.append('userCity', userLocation.city);
      if (userLocation?.state) params.append('userState', userLocation.state);
      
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

      const response = await fetch(`/api/businesses/search?${params}`);
      if (!response.ok) throw new Error('Search failed');
      
      const data = await response.json();
      const businesses = data.businesses || data;
      
      setSearchResults(businesses);
      onResults(businesses);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
      onResults([]);
    } finally {
      onLoading(false);
    }
  };

  // Effect for real-time search - only trigger when query or filters change
  useEffect(() => {
    const searchQuery = debouncedQuery?.trim() || '';
    const hasFilters = Object.keys(filters).length > 0;
    
    if (searchQuery || hasFilters) {
      performSearch(searchQuery, filters);
    } else {
      // Clear results when no query and no filters
      setSearchResults([]);
      onResults([]);
    }
  }, [debouncedQuery, filters]);

  const updateFilter = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const removeFilter = (key: keyof SearchFilters) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
  };

  const clearAllFilters = () => {
    setFilters({});
    setQuery('');
  };

  const activeFiltersCount = Object.keys(filters).length;

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Main search bar */}
      <div className="relative mb-4">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-miun-text-secondary" />
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busque por cidade, categoria ou amenidade..."
              className="pl-12 pr-4 py-4 bg-miun-card border border-miun-border rounded-2xl text-white placeholder-miun-text-secondary focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50"
            />
          </div>
          
          {/* Filter toggle button */}
          <Button
            onClick={() => setShowFilters(!showFilters)}
            variant="outline"
            className={`px-4 py-4 border-miun-border rounded-2xl transition-colors ${
              activeFiltersCount > 0 ? 'bg-orange-500/20 border-orange-500' : 'bg-miun-card'
            }`}
          >
            <Filter className="w-5 h-5 mr-2" />
            Filtros
            {activeFiltersCount > 0 && (
              <Badge className="ml-2 bg-orange-500 text-white">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      {/* Filters row */}
      {showFilters && (
        <div className="mb-4 p-4 bg-miun-card border border-miun-border rounded-2xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* City filter */}
            <div>
              <label className="text-sm font-medium text-white mb-2 block">Cidade</label>
              <Select value={filters.city || ''} onValueChange={(value) => updateFilter('city', value)}>
                <SelectTrigger className="bg-miun-dark border-miun-border text-white">
                  <SelectValue placeholder="Selecione uma cidade" />
                </SelectTrigger>
                <SelectContent className="bg-miun-dark border-miun-border">
                  {cities.map((city) => (
                    <SelectItem key={city} value={city} className="text-white hover:bg-miun-card">
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Category filter */}
            <div>
              <label className="text-sm font-medium text-white mb-2 block">Categoria</label>
              <Select value={filters.category || ''} onValueChange={(value) => updateFilter('category', value)}>
                <SelectTrigger className="bg-miun-dark border-miun-border text-white">
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent className="bg-miun-dark border-miun-border">
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.slug} className="text-white hover:bg-miun-card">
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Amenities filter */}
            <div>
              <label className="text-sm font-medium text-white mb-2 block">Amenidades</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full bg-miun-dark border-miun-border text-white justify-between">
                    {filters.amenities?.length ? `${filters.amenities.length} selecionadas` : 'Selecione amenidades'}
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 bg-miun-dark border-miun-border">
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {commonAmenities.map((amenity) => (
                      <div key={amenity} className="flex items-center space-x-2">
                        <Checkbox
                          id={amenity}
                          checked={filters.amenities?.includes(amenity) || false}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              updateFilter('amenities', [...(filters.amenities || []), amenity]);
                            } else {
                              updateFilter('amenities', filters.amenities?.filter(a => a !== amenity) || []);
                            }
                          }}
                        />
                        <label htmlFor={amenity} className="text-sm text-white cursor-pointer">
                          {amenity}
                        </label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Clear filters */}
          {activeFiltersCount > 0 && (
            <div className="mt-4 pt-4 border-t border-miun-border">
              <Button
                onClick={clearAllFilters}
                variant="ghost"
                size="sm"
                className="text-orange-500 hover:text-orange-400"
              >
                <X className="w-4 h-4 mr-2" />
                Limpar todos os filtros
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Active filters display */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {filters.city && (
            <Badge variant="secondary" className="bg-orange-500/20 text-orange-400 border-orange-500/50">
              Cidade: {filters.city}
              <button onClick={() => removeFilter('city')} className="ml-2">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {filters.category && (
            <Badge variant="secondary" className="bg-orange-500/20 text-orange-400 border-orange-500/50">
              {categories.find(c => c.slug === filters.category)?.name || filters.category}
              <button onClick={() => removeFilter('category')} className="ml-2">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {filters.amenities?.map((amenity) => (
            <Badge key={amenity} variant="secondary" className="bg-orange-500/20 text-orange-400 border-orange-500/50">
              {amenity}
              <button 
                onClick={() => updateFilter('amenities', filters.amenities?.filter(a => a !== amenity))}
                className="ml-2"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Location display */}
      {userLocation?.city && (
        <div className="flex items-center justify-center text-miun-text-secondary mb-4">
          <MapPin className="w-4 h-4 text-orange-500 mr-2" />
          <span>
            {userLocation.neighborhood ? `${userLocation.neighborhood}, ` : ''}
            {userLocation.city}, {userLocation.state}
          </span>
        </div>
      )}
    </div>
  );
}