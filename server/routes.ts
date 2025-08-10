import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBusinessSchema, insertCategorySchema, insertSubcategorySchema, insertFavoriteSchema, insertReviewSchema, createReviewSchema } from "@shared/schema";
import authRoutes from "./routes/auth";
import profileRoutes from "./routes/profile";
import uploadRoutes from "./routes/upload";
import businessRoutes from "./routes/business";

export async function registerRoutes(app: Express): Promise<Server> {
  // ========================================
  // SISTEMA DE ROTAS ORGANIZADAS - MIUN
  // ========================================
  
  // 1. AUTENTICAÇÃO DE USUÁRIOS CONSUMIDORES
  // Funções: login, registro, logout, verificação de sessão
  app.use("/api/auth", authRoutes);
  
  // 2. GERENCIAMENTO DE PERFIL DO USUÁRIO
  // Funções: dados do perfil, preferências, atualizações
  app.use("/api/profile", profileRoutes);
  
  // 3. SISTEMA DE UPLOAD DE ARQUIVOS
  // Funções: upload de imagens, gerenciamento de mídia
  app.use("/api/upload", uploadRoutes);
  
  // 4. SISTEMA EMPRESARIAL COMPLETO
  // Funções: autenticação empresarial, dashboard, gestão completa
  app.use("/api/business", businessRoutes);

  // ========================================
  // 5. SISTEMA DE CATEGORIAS
  // ========================================
  
  // Listar todas as categorias disponíveis
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Listar cidades disponíveis para busca
  app.get("/api/businesses/cities", async (req, res) => {
    try {
      const cities = await storage.getBusinessCities();
      res.json(cities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cities" });
    }
  });

  // Real-time business search with precise location filtering
  app.get("/api/businesses/search", async (req, res) => {
    try {
      console.log('=== BUSCA EM TEMPO REAL INICIADA ===');
      const {
        q: query,
        categories,
        minRating,
        priceRange,
        openNow,
        hasPhotos,
        verified,
        sortBy = 'distance',
        sortOrder = 'asc',
        latitude,
        longitude,
        neighborhood,
        city,
        state,
        radius = '10',
        strictLocation = 'false',
        userId,
        page = '1',
        limit = '20'
      } = req.query as any;

      const searchParams = {
        query: query?.trim() || undefined,
        categories: categories ? String(categories).split(',').filter(Boolean) : undefined,
        minRating: minRating ? parseFloat(String(minRating)) : undefined,
        priceRange: priceRange ? String(priceRange) : undefined,
        openNow: openNow === 'true',
        hasPhotos: hasPhotos === 'true',
        verified: verified === 'true',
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
        userId: userId ? parseInt(String(userId)) : undefined,
        pagination: {
          page: parseInt(String(page)),
          limit: parseInt(String(limit)),
        },
      };

      const result = await storage.searchBusinessesAdvanced(searchParams);
      
      const response = {
        ...result,
        metadata: {
          searchTime: new Date().toISOString(),
          strictLocationMode: searchParams.strictLocation,
          appliedFilters: {
            hasLocation: !!searchParams.location,
            hasQuery: !!searchParams.query,
            hasCategories: !!searchParams.categories?.length,
          }
        }
      };

      res.json(response);
    } catch (error) {
      console.error('Erro na busca em tempo real:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  });

  // Featured businesses (with optional user preference filtering)
  app.get("/api/businesses/featured", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      
      if (userId && !isNaN(parseInt(userId))) {
        // Return personalized featured businesses based on user preferences
        const businesses = await storage.getFeaturedBusinessesByUserPreferences(parseInt(userId));
        res.json(businesses);
      } else {
        // Return general featured businesses
        const businesses = await storage.getFeaturedBusinesses();
        res.json(businesses);
      }
    } catch (error) {
      console.error("Error fetching featured businesses:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Nearby businesses with simplified location filtering (bairro, cidade, estado)
  app.get("/api/businesses/nearby", async (req, res) => {
    try {
      const { neighborhood, city, state, userId } = req.query as {
        neighborhood?: string;
        city?: string;
        state?: string;
        userId?: string;
      };

      // Importar função corrigida temporariamente
      const { getNearbyBusinessesFixed } = await import('./nearby-fix');
      
      // Get businesses sorted by location proximity (simplified format)
      const businesses = await getNearbyBusinessesFixed({
        neighborhood,
        city,
        state,
        userId: userId ? parseInt(userId) : undefined
      });

      res.json(businesses);
    } catch (error) {
      console.error("Error fetching nearby businesses:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Subcategories
  app.get("/api/subcategories", async (req, res) => {
    try {
      const subcategories = await storage.getSubcategories();
      res.json(subcategories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch subcategories" });
    }
  });

  app.get("/api/categories/:categoryId/subcategories", async (req, res) => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      if (isNaN(categoryId)) {
        return res.status(400).json({ message: "Invalid category ID" });
      }
      
      const subcategories = await storage.getSubcategoriesByCategory(categoryId);
      res.json(subcategories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch subcategories" });
    }
  });

  // Advanced search endpoint with intelligent filtering
  app.get("/api/businesses/search", async (req, res) => {
    try {
      const {
        q,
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
        userId,
        preferredOnly,
        // Location filters
        neighborhood,
        city,
        state,
        latitude,
        longitude,
        radius = 10,
        // Pagination
        page = 1,
        limit = 20
      } = req.query;

      // Parse array parameters
      const categoryArray = categories ? (categories as string).split(',') : undefined;
      const subcategoryArray = subcategories ? (subcategories as string).split(',') : undefined;
      const amenityArray = amenities ? (amenities as string).split(',') : undefined;

      // Handle category parameter - can be a single category slug
      let finalCategories = categoryArray;
      if (!finalCategories && req.query.category) {
        finalCategories = [req.query.category as string];
      }

      const searchParams = {
        query: q as string,
        categories: finalCategories,
        subcategories: subcategoryArray,
        minRating: minRating ? parseFloat(minRating as string) : undefined,
        minReviews: minReviews ? parseInt(minReviews as string) : undefined,
        priceRange: priceRange as string,
        openNow: openNow === 'true',
        hasPhotos: hasPhotos === 'true',
        verified: verified === 'true',
        superhost: superhost === 'true',
        amenities: amenityArray,
        sortBy: sortBy as string,
        sortOrder: sortOrder as string,
        userId: userId ? parseInt(userId as string) : undefined,
        preferredOnly: preferredOnly === 'true',
        location: (neighborhood || city || state || latitude || longitude) ? {
          neighborhood: neighborhood as string,
          city: city as string || req.query.userCity as string,
          state: state as string || req.query.userState as string,
          latitude: latitude ? parseFloat(latitude as string) : undefined,
          longitude: longitude ? parseFloat(longitude as string) : undefined,
          radius: parseInt(radius as string),
        } : undefined,
        pagination: {
          page: parseInt(page as string),
          limit: Math.min(parseInt(limit as string), 50), // Max 50 results per page
        }
      };

      const results = await storage.searchBusinessesAdvanced(searchParams);
      res.json(results);
    } catch (error) {
      console.error("Error in advanced business search:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Location suggestions endpoint
  app.get("/api/locations/suggestions", async (req, res) => {
    try {
      const { q } = req.query;
      
      if (!q || (q as string).length < 2) {
        return res.json([]);
      }

      const suggestions = await storage.getLocationSuggestions(q as string);
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching location suggestions:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Businesses (with optional user preference filtering)
  app.get("/api/businesses", async (req, res) => {
    try {
      const { userId, preferredOnly = "false" } = req.query;
      
      if (userId && preferredOnly === "true" && !isNaN(parseInt(userId as string))) {
        // Return businesses based on user preferences
        const businesses = await storage.getBusinessesByUserPreferences(parseInt(userId as string));
        res.json(businesses);
      } else {
        // Return all businesses
        const businesses = await storage.getBusinesses();
        res.json(businesses);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch businesses" });
    }
  });

  app.get("/api/businesses/featured", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      
      if (userId && !isNaN(parseInt(userId))) {
        // Return personalized featured businesses based on user preferences
        const businesses = await storage.getFeaturedBusinessesByUserPreferences(parseInt(userId));
        res.json(businesses);
      } else {
        // Return general featured businesses
        const businesses = await storage.getFeaturedBusinesses();
        res.json(businesses);
      }
    } catch (error) {
      console.error("Error fetching featured businesses:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });



  app.get("/api/businesses/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid business ID" });
      }
      
      console.log(`Fetching business with ID: ${id}`);
      const business = await storage.getBusiness(id);
      if (!business) {
        console.log(`Business with ID ${id} not found`);
        return res.status(404).json({ message: "Business not found" });
      }

      console.log(`Business found: ${business.name}`);

      // Get category name
      let categoryName = null;
      try {
        if (business.categoryId) {
          const category = await storage.getCategory(business.categoryId);
          categoryName = category?.name;
        }
      } catch (e) {
        console.log('Error fetching category:', (e as Error).message);
      }

      const response = {
        ...business,
        categoryName
      };

      console.log('Sending business response with keys:', Object.keys(response));
      res.json(response);
    } catch (error) {
      console.error("Error fetching business:", error);
      res.status(500).json({ message: "Failed to fetch business", error: (error as Error).message });
    }
  });

  app.post("/api/businesses", async (req, res) => {
    try {
      const validatedData = insertBusinessSchema.parse(req.body);
      const business = await storage.createBusiness(validatedData);
      res.status(201).json(business);
    } catch (error) {
      res.status(400).json({ message: "Invalid business data" });
    }
  });

  // Reviews
  app.get("/api/businesses/:id/reviews", async (req, res) => {
    try {
      const businessId = parseInt(req.params.id);
      if (isNaN(businessId)) {
        return res.status(400).json({ message: "Invalid business ID" });
      }
      
      const reviews = await storage.getBusinessReviews(businessId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post("/api/businesses/:id/reviews", async (req, res) => {
    try {
      const businessId = parseInt(req.params.id);
      if (isNaN(businessId)) {
        return res.status(400).json({ message: "Invalid business ID" });
      }

      // For now, use demo user ID (since we're using the existing auth system)
      const userId = 1; // Demo user ID matching the current system

      // Allow updating existing review instead of blocking
      // const existingReview = await storage.getUserReview(userId, businessId);
      // if (existingReview) {
      //   return res.status(400).json({ message: "Você já avaliou este negócio" });
      // }

      // Validate review data
      const reviewData = createReviewSchema.parse({
        ...req.body,
        businessId,
      });

      const insertData = {
        userId,
        businessId,
        rating: reviewData.rating,
        comment: reviewData.comment || null,
      };

      const review = await storage.createReview(insertData);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ message: "Dados de avaliação inválidos" });
      }
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.delete("/api/businesses/:id/reviews", async (req, res) => {
    try {
      const businessId = parseInt(req.params.id);
      if (isNaN(businessId)) {
        return res.status(400).json({ message: "Invalid business ID" });
      }

      // Use demo user ID
      const userId = 1;

      // Check if user has a review for this business
      const existingReview = await storage.getUserReview(userId, businessId);
      if (!existingReview) {
        return res.status(404).json({ message: "Avaliação não encontrada" });
      }

      // Delete the review
      await storage.deleteReview(userId, businessId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting review:", error);
      res.status(500).json({ message: "Failed to delete review" });
    }
  });

  // Favorites
  app.get("/api/favorites", async (req, res) => {
    try {
      // For demo purposes, using user ID 1
      const userId = 1;
      const favorites = await storage.getUserFavorites(userId);
      res.json(favorites.map(business => ({ ...business, isFavorited: true })));
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.post("/api/favorites", async (req, res) => {
    try {
      const validatedData = insertFavoriteSchema.parse(req.body);
      const favorite = await storage.addFavorite(validatedData);
      res.status(201).json(favorite);
    } catch (error) {
      res.status(400).json({ message: "Invalid favorite data" });
    }
  });

  app.delete("/api/favorites/:businessId", async (req, res) => {
    try {
      const businessId = parseInt(req.params.businessId);
      const userId = 1; // Demo user ID
      
      if (isNaN(businessId)) {
        return res.status(400).json({ message: "Invalid business ID" });
      }
      
      await storage.removeFavorite(userId, businessId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  // User Profile (Demo)
  app.get("/api/user/profile", async (req, res) => {
    try {
      // For demo purposes, return user with ID 1
      const user = await storage.getUser(1);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  // User Stats (Demo)
  app.get("/api/user/stats", async (req, res) => {
    try {
      const userId = 1; // Demo user ID
      const favorites = await storage.getUserFavorites(userId);
      const stats = {
        totalFavorites: favorites.length,
        totalReviews: 0, // Would count user's reviews
        averageRating: 0, // Would calculate user's average rating given
      };
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  // General Stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
