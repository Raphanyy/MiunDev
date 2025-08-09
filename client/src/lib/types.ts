export interface Location {
  latitude: number;
  longitude: number;
}

export interface LocationData {
  neighborhood?: string;
  city?: string;
  state?: string;
  latitude?: number;
  longitude?: number;
  formatted?: string;
}

export interface GeolocationState {
  location: Location | null;
  error: string | null;
  loading: boolean;
}

export interface AdvancedSearchFilters {
  // Location filters
  location?: LocationData;
  radius?: number; // in km
  
  // Category filters
  categories?: string[];
  subcategories?: string[];
  
  // Rating and review filters
  minRating?: number;
  minReviews?: number;
  
  // Price filters
  priceRange?: string;
  
  // Availability filters
  openNow?: boolean;
  openLater?: { day: number; time: string };
  
  // Features filters
  hasPhotos?: boolean;
  verified?: boolean;
  superhost?: boolean;
  
  // Service filters
  amenities?: string[];
  
  // Sorting
  sortBy?: 'distance' | 'rating' | 'reviews' | 'newest' | 'popular';
  sortOrder?: 'asc' | 'desc';
  
  // User preferences
  preferredOnly?: boolean;
  showFavorites?: boolean;
}

export interface SearchFilters {
  category?: string;
  location?: string;
  radius?: number;
  priceRange?: string;
  rating?: number;
}

export interface BusinessWithDistance {
  id: number;
  name: string;
  description?: string;
  categoryName?: string;
  address: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  phone?: string;
  website?: string;
  email?: string;
  rating: string;
  reviewCount?: number;
  photos?: string[];
  distance?: number;
  proximityScore?: number;
  isFavorited?: boolean;
  isActive?: boolean;
  workingHours?: string;
  priceRange?: string;
  isVerified?: boolean;
}

export interface CategoryWithCount {
  id: number;
  name: string;
  slug: string;
  icon: string;
  businessCount: number;
}

export interface FilterTag {
  id: string;
  label: string;
  type: 'category' | 'location' | 'rating' | 'price' | 'amenity' | 'availability';
  value: any;
  removable: boolean;
}

export interface LocationSuggestion {
  id: string;
  name: string;
  type: 'neighborhood' | 'city' | 'state';
  fullAddress: string;
  businessCount?: number;
}
