export interface Location {
  latitude: number;
  longitude: number;
}

export interface GeolocationState {
  location: Location | null;
  error: string | null;
  loading: boolean;
}

export interface SearchFilters {
  category?: string;
  location?: string;
  radius?: number;
  priceRange?: string;
  rating?: number;
}

export interface BusinessWithDistance extends Business {
  distance?: number;
  isFavorited?: boolean;
}

export interface CategoryWithCount extends Category {
  businessCount: number;
}
