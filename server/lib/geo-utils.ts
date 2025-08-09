// Precise geographical utilities for real-time location filtering

export interface GeographicBounds {
  center: { lat: number; lng: number };
  radius: number; // in kilometers
  northeast?: { lat: number; lng: number };
  southwest?: { lat: number; lng: number };
}

export interface LocationScore {
  distance: number;
  relevanceScore: number;
  matchType: 'exact' | 'neighborhood' | 'city' | 'state' | 'none';
  withinRadius: boolean;
}

// Calculate precise distance between two points using Haversine formula
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// Calculate comprehensive location score
export function calculateLocationScore(
  userLocation: { lat: number; lng: number; neighborhood?: string; city?: string; state?: string },
  businessLocation: { lat?: number; lng?: number; neighborhood?: string; city?: string; state?: string },
  radiusKm: number = 10
): LocationScore {
  let distance = Infinity;
  let relevanceScore = 0;
  let matchType: LocationScore['matchType'] = 'none';
  let withinRadius = false;

  // Calculate distance if coordinates are available
  if (
    userLocation.lat && userLocation.lng && 
    businessLocation.lat && businessLocation.lng
  ) {
    distance = calculateDistance(
      userLocation.lat,
      userLocation.lng,
      businessLocation.lat,
      businessLocation.lng
    );
    withinRadius = distance <= radiusKm;
  }

  // Determine match type and relevance score
  if (
    userLocation.neighborhood && businessLocation.neighborhood &&
    normalizeString(userLocation.neighborhood) === normalizeString(businessLocation.neighborhood)
  ) {
    matchType = 'neighborhood';
    relevanceScore = 100;
  } else if (
    userLocation.city && businessLocation.city &&
    normalizeString(userLocation.city) === normalizeString(businessLocation.city)
  ) {
    matchType = 'city';
    relevanceScore = 70;
  } else if (
    userLocation.state && businessLocation.state &&
    normalizeString(userLocation.state) === normalizeString(businessLocation.state)
  ) {
    matchType = 'state';
    relevanceScore = 40;
  }

  // Boost score based on distance
  if (distance < Infinity) {
    if (distance <= 1) relevanceScore += 30;
    else if (distance <= 5) relevanceScore += 20;
    else if (distance <= 10) relevanceScore += 10;
    else if (distance <= 25) relevanceScore += 5;
  }

  // Penalty for businesses outside radius
  if (!withinRadius && distance < Infinity) {
    relevanceScore *= 0.3; // Reduce score by 70%
  }

  return {
    distance,
    relevanceScore,
    matchType,
    withinRadius,
  };
}

// Normalize strings for comparison (remove accents, lowercase, trim)
function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .trim();
}

// Create geographic bounds from center and radius
export function createGeographicBounds(
  centerLat: number,
  centerLng: number,
  radiusKm: number
): GeographicBounds {
  // Calculate approximate bounding box
  const latDelta = radiusKm / 111; // Rough km to degrees conversion
  const lngDelta = radiusKm / (111 * Math.cos(toRadians(centerLat)));

  return {
    center: { lat: centerLat, lng: centerLng },
    radius: radiusKm,
    northeast: {
      lat: centerLat + latDelta,
      lng: centerLng + lngDelta,
    },
    southwest: {
      lat: centerLat - latDelta,
      lng: centerLng - lngDelta,
    },
  };
}

// Check if a point is within geographic bounds
export function isWithinBounds(
  pointLat: number,
  pointLng: number,
  bounds: GeographicBounds
): boolean {
  if (!bounds.northeast || !bounds.southwest) {
    // Fallback to radius check
    const distance = calculateDistance(
      bounds.center.lat,
      bounds.center.lng,
      pointLat,
      pointLng
    );
    return distance <= bounds.radius;
  }

  return (
    pointLat <= bounds.northeast.lat &&
    pointLat >= bounds.southwest.lat &&
    pointLng <= bounds.northeast.lng &&
    pointLng >= bounds.southwest.lng
  );
}

// Sort businesses by location relevance
export function sortBusinessesByRelevance<T extends {
  latitude?: string | null;
  longitude?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
}>(
  businesses: T[],
  userLocation: { lat: number; lng: number; neighborhood?: string; city?: string; state?: string },
  radiusKm: number = 10
): (T & { locationScore: LocationScore })[] {
  return businesses
    .map(business => {
      const businessLoc = {
        lat: business.latitude ? parseFloat(business.latitude) : undefined,
        lng: business.longitude ? parseFloat(business.longitude) : undefined,
        neighborhood: business.neighborhood || undefined,
        city: business.city || undefined,
        state: business.state || undefined,
      };

      const locationScore = calculateLocationScore(userLocation, businessLoc, radiusKm);

      return {
        ...business,
        locationScore,
      };
    })
    .sort((a, b) => {
      // Primary sort: relevance score
      if (b.locationScore.relevanceScore !== a.locationScore.relevanceScore) {
        return b.locationScore.relevanceScore - a.locationScore.relevanceScore;
      }
      
      // Secondary sort: distance (closer first)
      return a.locationScore.distance - b.locationScore.distance;
    });
}

// Filter businesses by strict geographic criteria
export function filterBusinessesByLocation<T extends {
  latitude?: string | null;
  longitude?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
}>(
  businesses: T[],
  userLocation: { lat: number; lng: number; neighborhood?: string; city?: string; state?: string },
  radiusKm: number = 10,
  strictMode: boolean = false
): T[] {
  return businesses.filter(business => {
    const businessLoc = {
      lat: business.latitude ? parseFloat(business.latitude) : undefined,
      lng: business.longitude ? parseFloat(business.longitude) : undefined,
      neighborhood: business.neighborhood || undefined,
      city: business.city || undefined,
      state: business.state || undefined,
    };

    const score = calculateLocationScore(userLocation, businessLoc, radiusKm);

    if (strictMode) {
      // Only show businesses within radius or with exact matches
      return score.withinRadius || score.matchType === 'neighborhood';
    } else {
      // Show relevant businesses with minimum score
      return score.relevanceScore >= 30;
    }
  });
}