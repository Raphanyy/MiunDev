import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  MapPin,
  Filter,
  Star,
  Clock,
  DollarSign,
  Shield,
  Wifi,
  Car,
  Coffee,
  X,
  ChevronDown,
  ChevronUp,
  Search,
  Target,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AdvancedSearchFilters, LocationData, FilterTag, CategoryWithCount } from '@/lib/types';
import { useSmartLocation } from '@/hooks/use-smart-location';

interface SmartFiltersProps {
  filters: AdvancedSearchFilters;
  onFiltersChange: (filters: AdvancedSearchFilters) => void;
  onLocationChange?: (location: LocationData) => void;
  isOpen: boolean;
  onToggle: () => void;
  appliedFiltersCount: number;
}

const priceRanges = [
  { value: 'budget', label: 'Econômico (R$ 0-25)', min: 0, max: 25 },
  { value: 'moderate', label: 'Moderado (R$ 25-50)', min: 25, max: 50 },
  { value: 'expensive', label: 'Caro (R$ 50-100)', min: 50, max: 100 },
  { value: 'luxury', label: 'Luxo (R$ 100+)', min: 100, max: 999 },
];

const sortOptions = [
  { value: 'distance', label: 'Distância' },
  { value: 'rating', label: 'Avaliação' },
  { value: 'reviews', label: 'Mais avaliados' },
  { value: 'newest', label: 'Mais recentes' },
  { value: 'popular', label: 'Mais populares' },
];

const commonAmenities = [
  { value: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { value: 'parking', label: 'Estacionamento', icon: Car },
  { value: 'coffee', label: 'Café', icon: Coffee },
];

export function SmartFilters({
  filters,
  onFiltersChange,
  onLocationChange,
  isOpen,
  onToggle,
  appliedFiltersCount,
}: SmartFiltersProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    location: true,
    categories: true,
    ratings: false,
    price: false,
    availability: false,
    features: false,
  });

  const {
    effectiveLocation,
    isLocationSet,
    requestGPSLocation,
    setManualLocation,
    isLoading: isLocationLoading,
    error: locationError,
    hasPermission,
  } = useSmartLocation();

  // Fetch categories
  const { data: categories = [] } = useQuery<CategoryWithCount[]>({
    queryKey: ['/api/categories'],
    queryFn: async () => {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json();
    },
  });

  // Sync location with parent
  useEffect(() => {
    if (effectiveLocation && onLocationChange) {
      onLocationChange(effectiveLocation);
    }
  }, [effectiveLocation, onLocationChange]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const updateFilters = (newFilters: Partial<AdvancedSearchFilters>) => {
    onFiltersChange({ ...filters, ...newFilters });
  };

  const toggleCategory = (categorySlug: string) => {
    const categories = filters.categories || [];
    const isSelected = categories.includes(categorySlug);
    
    const newCategories = isSelected 
      ? categories.filter(c => c !== categorySlug)
      : [...categories, categorySlug];
    
    updateFilters({ categories: newCategories });
  };

  const toggleAmenity = (amenity: string) => {
    const amenities = filters.amenities || [];
    const isSelected = amenities.includes(amenity);
    
    const newAmenities = isSelected 
      ? amenities.filter(a => a !== amenity)
      : [...amenities, amenity];
    
    updateFilters({ amenities: newAmenities });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      location: effectiveLocation || undefined,
      sortBy: 'distance',
      sortOrder: 'asc',
    });
  };

  const getFilterTags = (): FilterTag[] => {
    const tags: FilterTag[] = [];

    // Location tag
    if (effectiveLocation) {
      tags.push({
        id: 'location',
        label: effectiveLocation.formatted || 'Localização atual',
        type: 'location',
        value: effectiveLocation,
        removable: true,
      });
    }

    // Category tags
    filters.categories?.forEach(categorySlug => {
      const category = categories.find(c => c.slug === categorySlug);
      if (category) {
        tags.push({
          id: `category-${categorySlug}`,
          label: category.name,
          type: 'category',
          value: categorySlug,
          removable: true,
        });
      }
    });

    // Rating tag
    if (filters.minRating && filters.minRating > 0) {
      tags.push({
        id: 'rating',
        label: `${filters.minRating}+ estrelas`,
        type: 'rating',
        value: filters.minRating,
        removable: true,
      });
    }

    // Price tag
    if (filters.priceRange) {
      const priceRange = priceRanges.find(p => p.value === filters.priceRange);
      if (priceRange) {
        tags.push({
          id: 'price',
          label: priceRange.label,
          type: 'price',
          value: filters.priceRange,
          removable: true,
        });
      }
    }

    // Availability tags
    if (filters.openNow) {
      tags.push({
        id: 'open-now',
        label: 'Aberto agora',
        type: 'availability',
        value: true,
        removable: true,
      });
    }

    // Amenity tags
    filters.amenities?.forEach(amenity => {
      const amenityInfo = commonAmenities.find(a => a.value === amenity);
      if (amenityInfo) {
        tags.push({
          id: `amenity-${amenity}`,
          label: amenityInfo.label,
          type: 'amenity',
          value: amenity,
          removable: true,
        });
      }
    });

    return tags;
  };

  const removeFilterTag = (tagId: string) => {
    const tag = getFilterTags().find(t => t.id === tagId);
    if (!tag) return;

    switch (tag.type) {
      case 'location':
        // Can't remove location, but can request new one
        break;
      case 'category':
        toggleCategory(tag.value);
        break;
      case 'rating':
        updateFilters({ minRating: undefined });
        break;
      case 'price':
        updateFilters({ priceRange: undefined });
        break;
      case 'availability':
        if (tagId === 'open-now') {
          updateFilters({ openNow: false });
        }
        break;
      case 'amenity':
        toggleAmenity(tag.value);
        break;
    }
  };

  return (
    <div className="border-b border-miun-border bg-miun-card">
      {/* Filter Header */}
      <div className="px-4 py-3 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={onToggle}
          className="flex items-center gap-2 text-white"
        >
          <Filter className="w-4 h-4" />
          Filtros
          {appliedFiltersCount > 0 && (
            <Badge variant="secondary" className="bg-orange-500 text-white text-xs">
              {appliedFiltersCount}
            </Badge>
          )}
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </Button>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-miun-text-secondary">
            Limpar
          </Button>
        </div>
      </div>

      {/* Applied Filter Tags */}
      {getFilterTags().length > 0 && (
        <div className="px-4 pb-3 flex flex-wrap gap-2">
          {getFilterTags().map(tag => (
            <Badge
              key={tag.id}
              variant="secondary"
              className="bg-orange-500/20 text-orange-400 border-orange-500/30 flex items-center gap-1"
            >
              {tag.label}
              {tag.removable && (
                <X
                  className="w-3 h-3 cursor-pointer hover:text-orange-300"
                  onClick={() => removeFilterTag(tag.id)}
                />
              )}
            </Badge>
          ))}
        </div>
      )}

      {/* Expanded Filters */}
      {isOpen && (
        <div className="px-4 pb-4 space-y-4 max-h-96 overflow-y-auto">
          {/* Location Section */}
          <Collapsible open={expandedSections.location} onOpenChange={(open) => toggleSection('location')}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between text-white">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-500" />
                  Localização
                </div>
                <ChevronDown className="w-4 h-4" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 space-y-3">
              <div className="text-sm text-miun-text-secondary">
                {effectiveLocation?.formatted || 'Localização não definida'}
              </div>
              
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={requestGPSLocation}
                  disabled={isLocationLoading}
                  className="flex items-center gap-1"
                >
                  <Target className="w-3 h-3" />
                  {isLocationLoading ? 'Localizando...' : 'Usar GPS'}
                </Button>
                
                <Button
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-1"
                >
                  <Search className="w-3 h-3" />
                  Buscar local
                </Button>
              </div>

              {filters.radius !== undefined && (
                <div className="space-y-2">
                  <Label className="text-sm text-miun-text-secondary">
                    Raio: {filters.radius}km
                  </Label>
                  <Slider
                    value={[filters.radius]}
                    onValueChange={(value) => updateFilters({ radius: value[0] })}
                    max={50}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>

          {/* Categories Section */}
          <Collapsible open={expandedSections.categories} onOpenChange={(open) => toggleSection('categories')}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between text-white">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-orange-500" />
                  Categorias
                </div>
                <ChevronDown className="w-4 h-4" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <div className="grid grid-cols-2 gap-2">
                {categories.map(category => (
                  <Button
                    key={category.id}
                    variant={filters.categories?.includes(category.slug) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleCategory(category.slug)}
                    className="justify-start text-xs"
                  >
                    {category.name}
                    {category.businessCount > 0 && (
                      <Badge variant="secondary" className="ml-auto text-xs">
                        {category.businessCount}
                      </Badge>
                    )}
                  </Button>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Rating & Reviews Section */}
          <Collapsible open={expandedSections.ratings} onOpenChange={(open) => toggleSection('ratings')}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between text-white">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-orange-500" />
                  Avaliação
                </div>
                <ChevronDown className="w-4 h-4" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 space-y-3">
              <div className="space-y-2">
                <Label className="text-sm text-miun-text-secondary">
                  Mínimo de estrelas: {filters.minRating || 0}
                </Label>
                <Slider
                  value={[filters.minRating || 0]}
                  onValueChange={(value) => updateFilters({ minRating: value[0] })}
                  max={5}
                  min={0}
                  step={0.5}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm text-miun-text-secondary">
                  Mínimo de avaliações: {filters.minReviews || 0}
                </Label>
                <Slider
                  value={[filters.minReviews || 0]}
                  onValueChange={(value) => updateFilters({ minReviews: value[0] })}
                  max={50}
                  min={0}
                  step={1}
                  className="w-full"
                />
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Price Section */}
          <Collapsible open={expandedSections.price} onOpenChange={(open) => toggleSection('price')}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between text-white">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-orange-500" />
                  Preço
                </div>
                <ChevronDown className="w-4 h-4" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <div className="grid grid-cols-1 gap-2">
                {priceRanges.map(range => (
                  <Button
                    key={range.value}
                    variant={filters.priceRange === range.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => updateFilters({ 
                      priceRange: filters.priceRange === range.value ? undefined : range.value 
                    })}
                    className="justify-start text-xs"
                  >
                    {range.label}
                  </Button>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Availability Section */}
          <Collapsible open={expandedSections.availability} onOpenChange={(open) => toggleSection('availability')}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between text-white">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-500" />
                  Disponibilidade
                </div>
                <ChevronDown className="w-4 h-4" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 space-y-3">
              <div className="flex items-center space-x-2">
                <Switch
                  id="open-now"
                  checked={filters.openNow || false}
                  onCheckedChange={(checked) => updateFilters({ openNow: checked })}
                />
                <Label htmlFor="open-now" className="text-sm">Aberto agora</Label>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Features Section */}
          <Collapsible open={expandedSections.features} onOpenChange={(open) => toggleSection('features')}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between text-white">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-orange-500" />
                  Recursos
                </div>
                <ChevronDown className="w-4 h-4" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 space-y-3">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="verified"
                    checked={filters.verified || false}
                    onCheckedChange={(checked) => updateFilters({ verified: checked })}
                  />
                  <Label htmlFor="verified" className="text-sm">Verificado</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="has-photos"
                    checked={filters.hasPhotos || false}
                    onCheckedChange={(checked) => updateFilters({ hasPhotos: checked })}
                  />
                  <Label htmlFor="has-photos" className="text-sm">Com fotos</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="superhost"
                    checked={filters.superhost || false}
                    onCheckedChange={(checked) => updateFilters({ superhost: checked })}
                  />
                  <Label htmlFor="superhost" className="text-sm">Superhost</Label>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm text-miun-text-secondary">Comodidades</Label>
                <div className="grid grid-cols-2 gap-2">
                  {commonAmenities.map(amenity => {
                    const Icon = amenity.icon;
                    return (
                      <Button
                        key={amenity.value}
                        variant={filters.amenities?.includes(amenity.value) ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleAmenity(amenity.value)}
                        className="justify-start text-xs"
                      >
                        <Icon className="w-3 h-3 mr-1" />
                        {amenity.label}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Sort Section */}
          <div className="space-y-2">
            <Label className="text-sm text-miun-text-secondary">Ordenar por</Label>
            <Select
              value={filters.sortBy || 'distance'}
              onValueChange={(value) => updateFilters({ 
                sortBy: value as any,
                sortOrder: value === 'distance' ? 'asc' : 'desc'
              })}
            >
              <SelectTrigger className="bg-miun-card border-miun-border text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  );
}