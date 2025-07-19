import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { insertBusinessSchema, insertCategorySchema, insertSubcategorySchema, insertFavoriteSchema, insertReviewSchema, registerSchema, loginSchema } from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "miun-dev-secret-key-ultra-secure-2024";

// Middleware para verificar token com validação adicional
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token de acesso necessário' });
  }

  // Verificar formato básico do token JWT
  if (!token.includes('.') || token.split('.').length !== 3) {
    return res.status(403).json({ message: 'Token inválido' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      console.warn('Token verification failed:', err.name);
      return res.status(403).json({ message: 'Token inválido ou expirado' });
    }
    
    // Verificar se o payload contém informações necessárias
    if (!user.userId || !user.username) {
      return res.status(403).json({ message: 'Token inválido' });
    }
    
    req.user = user;
    next();
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth endpoints
  app.post("/api/auth/register", async (req, res) => {
    try {
      // Validação extra de entrada
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({ message: "Dados inválidos" });
      }

      const validatedData = registerSchema.parse(req.body);
      
      // Sanitizar username (remover espaços e caracteres especiais perigosos)
      const sanitizedUsername = validatedData.username.trim().toLowerCase();
      
      // Verificar se username contém apenas caracteres válidos
      if (!/^[a-zA-Z0-9_-]+$/.test(sanitizedUsername)) {
        return res.status(400).json({ 
          message: "Nome de usuário deve conter apenas letras, números, _ e -" 
        });
      }

      // Verificar se username já existe
      const existingUser = await storage.getUserByUsername(sanitizedUsername);
      if (existingUser) {
        return res.status(400).json({ 
          message: "Este nome de usuário já está em uso" 
        });
      }

      // Criptografar senha com salt rounds mais altos para maior segurança
      const hashedPassword = await bcrypt.hash(validatedData.password, 12);

      // Criar usuário
      const newUser = await storage.createUser({
        username: sanitizedUsername,
        password: hashedPassword,
      });

      // Gerar token com informações mínimas necessárias
      const token = jwt.sign(
        { 
          userId: newUser.id, 
          username: newUser.username,
          iat: Math.floor(Date.now() / 1000)
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.status(201).json({
        message: "Usuário criado com sucesso",
        token,
        user: {
          id: newUser.id,
          username: newUser.username,
        }
      });
    } catch (error: any) {
      if (error.errors) {
        // Erros de validação do Zod
        return res.status(400).json({
          message: "Dados inválidos",
          errors: error.errors.map((err: any) => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      
      console.error("Registration error:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      // Validação extra de entrada
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({ message: "Dados inválidos" });
      }

      const validatedData = loginSchema.parse(req.body);
      
      // Sanitizar username
      const sanitizedUsername = validatedData.username.trim().toLowerCase();
      
      // Buscar usuário
      const user = await storage.getUserByUsername(sanitizedUsername);
      if (!user) {
        // Delay intencional para prevenir ataques de timing
        await new Promise(resolve => setTimeout(resolve, 1000));
        return res.status(401).json({ 
          message: "Nome de usuário ou senha incorretos" 
        });
      }

      // Verificar senha
      const isValidPassword = await bcrypt.compare(validatedData.password, user.password);
      if (!isValidPassword) {
        // Delay intencional para prevenir ataques de timing
        await new Promise(resolve => setTimeout(resolve, 1000));
        return res.status(401).json({ 
          message: "Nome de usuário ou senha incorretos" 
        });
      }

      // Gerar token com informações mínimas necessárias
      const token = jwt.sign(
        { 
          userId: user.id, 
          username: user.username,
          iat: Math.floor(Date.now() / 1000)
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        message: "Login realizado com sucesso",
        token,
        user: {
          id: user.id,
          username: user.username,
        }
      });
    } catch (error: any) {
      if (error.errors) {
        // Erros de validação do Zod
        return res.status(400).json({
          message: "Dados inválidos",
          errors: error.errors.map((err: any) => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      
      console.error("Login error:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: "Usuário não encontrado" });
      }

      res.json({
        id: user.id,
        username: user.username,
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });



  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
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

  // Businesses
  app.get("/api/businesses", async (req, res) => {
    try {
      const businesses = await storage.getBusinesses();
      res.json(businesses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch businesses" });
    }
  });

  app.get("/api/businesses/featured", async (req, res) => {
    try {
      const businesses = await storage.getFeaturedBusinesses();
      res.json(businesses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch featured businesses" });
    }
  });

  app.get("/api/businesses/search", async (req, res) => {
    try {
      const { q, category, priceRange, sortBy } = req.query;
      const categoryRecord = category ? await storage.getCategoryBySlug(category as string) : undefined;
      const businesses = await storage.searchBusinesses(
        q as string || "",
        categoryRecord?.id
      );
      res.json(businesses);
    } catch (error) {
      res.status(500).json({ message: "Failed to search businesses" });
    }
  });

  app.get("/api/businesses/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid business ID" });
      }
      
      const business = await storage.getBusiness(id);
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      
      res.json(business);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch business" });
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
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      const validatedData = insertReviewSchema.parse(req.body);
      const review = await storage.createReview(validatedData);
      res.status(201).json(review);
    } catch (error) {
      res.status(400).json({ message: "Invalid review data" });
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
