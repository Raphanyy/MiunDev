import { Router } from 'express';
import { storage } from '../storage';
import { authenticateToken } from '../lib/auth';
import { AdvancedSearchParams } from '../storage';

export const realtimeRouter = Router();

// Real-time business search with precise location filtering
realtimeRouter.get('/businesses/search', async (req, res) => {
  try {
    console.log('=== BUSCA EM TEMPO REAL INICIADA ===');
    const {
      q: query,
      categories,
      subcategories,
      minRating,
      minReviews,
      priceRange,
      openNow,
      hasPhotos,
      verified,
      superhost,
      amenities,
      sortBy = 'distance',
      sortOrder = 'asc',
      latitude,
      longitude,
      neighborhood,
      city,
      state,
      radius = '10',
      locationAccuracy,
      strictLocation = 'false',
      realTimeMode = 'false',
      userId,
      page = '1',
      limit = '20'
    } = req.query as any;

    // Parse parameters
    const searchParams: AdvancedSearchParams = {
      query: query?.trim() || undefined,
      categories: categories ? String(categories).split(',').filter(Boolean) : undefined,
      subcategories: subcategories ? String(subcategories).split(',').filter(Boolean) : undefined,
      minRating: minRating ? parseFloat(String(minRating)) : undefined,
      minReviews: minReviews ? parseInt(String(minReviews)) : undefined,
      priceRange: priceRange ? String(priceRange) : undefined,
      openNow: openNow === 'true',
      hasPhotos: hasPhotos === 'true',
      verified: verified === 'true',
      superhost: superhost === 'true',
      amenities: amenities ? String(amenities).split(',').filter(Boolean) : undefined,
      sortBy: String(sortBy) as any,
      sortOrder: String(sortOrder) as any,
      location: (latitude || longitude || neighborhood || city || state) ? {
        latitude: latitude ? parseFloat(String(latitude)) : undefined,
        longitude: longitude ? parseFloat(String(longitude)) : undefined,
        neighborhood: neighborhood ? String(neighborhood) : undefined,
        city: city ? String(city) : undefined,
        state: state ? String(state) : undefined,
        radius: parseInt(String(radius)),
      } : undefined,
      strictLocation: strictLocation === 'true',
      realTimeMode: realTimeMode === 'true',
      userId: userId ? parseInt(String(userId)) : undefined,
      pagination: {
        page: parseInt(String(page)),
        limit: parseInt(String(limit)),
      },
    };

    console.log('Parâmetros de busca em tempo real:', {
      location: searchParams.location,
      strictLocation: searchParams.strictLocation,
      realTimeMode: searchParams.realTimeMode,
      accuracy: locationAccuracy ? parseFloat(String(locationAccuracy)) : undefined,
    });

    // Execute real-time search
    const result = await storage.searchBusinessesAdvanced(searchParams);
    
    // Add real-time metadata
    const response = {
      ...result,
      metadata: {
        searchTime: new Date().toISOString(),
        realTimeMode: searchParams.realTimeMode,
        strictLocationMode: searchParams.strictLocation,
        locationAccuracy: locationAccuracy ? parseFloat(String(locationAccuracy)) : null,
        appliedFilters: {
          hasLocation: !!searchParams.location,
          hasQuery: !!searchParams.query,
          hasCategories: !!searchParams.categories?.length,
          hasPriceFilter: !!searchParams.priceRange,
          hasRatingFilter: !!searchParams.minRating,
        }
      }
    };

    console.log(`=== BUSCA EM TEMPO REAL CONCLUÍDA: ${result.total} resultados ===`);

    res.json(response);
  } catch (error) {
    console.error('Erro na busca em tempo real:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: 'Falha na busca em tempo real'
    });
  }
});

// Get real-time business updates (for auto-refresh)
realtimeRouter.get('/businesses/updates', authenticateToken, async (req, res) => {
  try {
    const { since, latitude, longitude, radius = '10' } = req.query as any;
    const userId = req.user?.userId;

    // Get businesses updated since timestamp
    const sinceDate = since ? new Date(String(since)) : new Date(Date.now() - 300000); // 5 minutes ago
    
    // This would typically query for businesses updated since sinceDate
    // For now, return recent changes
    const updates = {
      newBusinesses: [], // Businesses added since timestamp
      updatedBusinesses: [], // Businesses modified since timestamp
      deactivatedBusinesses: [], // Businesses deactivated since timestamp
      lastUpdate: new Date().toISOString(),
    };

    res.json(updates);
  } catch (error) {
    console.error('Erro ao buscar atualizações:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Real-time location validation
realtimeRouter.post('/location/validate', async (req, res) => {
  try {
    const { latitude, longitude, accuracy } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Coordenadas obrigatórias' });
    }

    // Validate coordinates
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    const acc = accuracy ? parseFloat(accuracy) : null;

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ error: 'Coordenadas inválidas' });
    }

    // Validate accuracy (if provided)
    let qualityLevel = 'unknown';
    if (acc !== null) {
      if (acc <= 50) qualityLevel = 'high';
      else if (acc <= 100) qualityLevel = 'medium';
      else if (acc <= 500) qualityLevel = 'low';
      else qualityLevel = 'poor';
    }

    res.json({
      valid: true,
      coordinates: { latitude: lat, longitude: lng },
      accuracy: acc,
      qualityLevel,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Erro na validação de localização:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});