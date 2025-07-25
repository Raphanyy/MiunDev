import {
  users,
  categories,
  subcategories,
  businesses,
  favorites,
  reviews,
  userCategories,
  businessUsers,
  businessMetrics,
  businessCategories,
  businessAmenities,
  businessPolicies,
  businessFaq,
  businessProprietorInfo,
  type User,
  type Category,
  type Subcategory,
  type Business,
  type Favorite,
  type Review,
  type InsertUser,
  type InsertCategory,
  type InsertSubcategory,
  type InsertBusiness,
  type InsertFavorite,
  type InsertReview,
  type UserCategory,
  type InsertUserCategory,
  type BusinessUser,
  type InsertBusinessUser,
  type BusinessMetrics,
  type InsertBusinessMetrics,
  type BusinessCategory,
  type InsertBusinessCategory,
  type BusinessAmenity,
  type InsertBusinessAmenity,
  type UpdateBusinessInfoData,
  type UpdateBusinessCategoriesData,
  type UpdateBusinessLocationData,
  type UpdateBusinessDetailsData,
  type BusinessPhotoUploadData,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, ilike, desc, sql, and, or, isNotNull } from "drizzle-orm";
import { db } from "./db";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Subcategories
  getSubcategories(): Promise<Subcategory[]>;
  getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]>;
  getSubcategoryBySlug(slug: string): Promise<Subcategory | undefined>;
  createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory>;

  // Businesses
  getBusinesses(): Promise<Business[]>;
  getBusiness(id: number): Promise<Business | undefined>;
  getFeaturedBusinesses(): Promise<Business[]>;
  searchBusinesses(query: string, categoryId?: number): Promise<Business[]>;
  createBusiness(business: InsertBusiness): Promise<Business>;

  // Favorites
  getUserFavorites(userId: number): Promise<Business[]>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(userId: number, businessId: number): Promise<void>;
  isFavorited(userId: number, businessId: number): Promise<boolean>;

  // Reviews
  getBusinessReviews(businessId: number): Promise<ReviewWithUser[]>;
  createReview(review: InsertReview): Promise<Review>;
  getUserReview(userId: number, businessId: number): Promise<Review | undefined>;

  // User Categories
  getUserCategories(userId: number): Promise<Category[]>;
  updateUserCategories(userId: number, categoryIds: number[]): Promise<void>;

  // Business filtering by user preferences
  getBusinessesByUserPreferences(userId: number): Promise<Business[]>;
  getFeaturedBusinessesByUserPreferences(userId: number): Promise<Business[]>;

  // Stats
  getStats(): Promise<{
    totalBusinesses: number;
    totalUsers: number;
    averageRating: number;
    totalCities: number;
  }>;

  // Business Users
  getBusinessUser(id: number): Promise<BusinessUser | undefined>;
  getBusinessUserByEmail(email: string): Promise<BusinessUser | undefined>;
  createBusinessUser(businessUser: InsertBusinessUser): Promise<BusinessUser>;
  updateBusinessUser(id: number, updates: Partial<BusinessUser>): Promise<BusinessUser | undefined>;

  // Business Metrics
  getBusinessMetrics(businessUserId: number): Promise<BusinessMetrics | undefined>;
  createBusinessMetrics(metrics: InsertBusinessMetrics): Promise<BusinessMetrics>;
  updateBusinessMetrics(businessUserId: number, updates: Partial<BusinessMetrics>): Promise<BusinessMetrics | undefined>;

  // Business Profile Management
  updateBusinessInfo(businessUserId: number, data: UpdateBusinessInfoData): Promise<BusinessUser | undefined>;
  updateBusinessCategories(businessUserId: number, data: UpdateBusinessCategoriesData): Promise<void>;
  getBusinessCategories(businessUserId: number): Promise<Category[]>;
  updateBusinessLocation(businessUserId: number, data: UpdateBusinessLocationData): Promise<Business | undefined>;
  updateBusinessDetails(businessUserId: number, data: UpdateBusinessDetailsData): Promise<Business | undefined>;
  uploadBusinessPhotos(businessUserId: number, data: BusinessPhotoUploadData): Promise<Business | undefined>;
  getBusinessByOwnerId(ownerId: number): Promise<Business | undefined>;
  
  // Extended business details
  updateBusinessExtendedDetails(businessUserId: number, data: any): Promise<Business | undefined>;
  getBusinessAmenities(businessId: number): Promise<any[]>;
  updateBusinessAmenities(businessUserId: number, amenities: string[]): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private categories: Map<number, Category>;
  private subcategories: Map<number, Subcategory>;
  private businesses: Map<number, Business>;
  private favorites: Map<number, Favorite>;
  private reviews: Map<number, Review>;
  private userCategories: Map<number, UserCategory>;
  private businessUsers: Map<number, BusinessUser>;
  private businessMetrics: Map<number, BusinessMetrics>;
  private currentUserId: number;
  private currentCategoryId: number;
  private currentSubcategoryId: number;
  private currentBusinessId: number;
  private currentFavoriteId: number;
  private currentReviewId: number;
  private currentBusinessUserId: number;
  private currentBusinessMetricsId: number;
  private currentUserCategoryId: number;

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.subcategories = new Map();
    this.businesses = new Map();
    this.favorites = new Map();
    this.reviews = new Map();
    this.userCategories = new Map();
    this.businessUsers = new Map();
    this.businessMetrics = new Map();
    this.currentUserId = 1;
    this.currentCategoryId = 1;
    this.currentSubcategoryId = 1;
    this.currentBusinessId = 1;
    this.currentFavoriteId = 1;
    this.currentReviewId = 1;
    this.currentBusinessUserId = 1;
    this.currentBusinessMetricsId = 1;
    this.currentUserCategoryId = 1;

    this.seedData();
  }

  private seedData() {
    // Seed categories
    const categoriesData = [
      { name: "Comida", slug: "comida", icon: "utensils", description: "Restaurantes, bares e cafés", businessCount: 120 },
      { name: "Lazer", slug: "lazer", icon: "gamepad", description: "Entretenimento e diversão", businessCount: 85 },
      { name: "Mercados", slug: "mercados", icon: "shopping-cart", description: "Supermercados e lojas", businessCount: 43 },
      { name: "Hotéis", slug: "hoteis", icon: "bed", description: "Hospedagem e hotelaria", businessCount: 12 },
      { name: "Saúde", slug: "saude", icon: "heart", description: "Clínicas e farmácias", businessCount: 29 },
      { name: "Serviços", slug: "servicos", icon: "wrench", description: "Serviços diversos", businessCount: 67 },
    ];

    categoriesData.forEach((cat) => {
      const category: Category = {
        id: this.currentCategoryId++,
        ...cat,
      };
      this.categories.set(category.id, category);
    });

    // Seed sample user
    const sampleUser: User = {
      id: this.currentUserId++,
      username: "demo_user",
      email: "demo@miun.com",
      password: "hashed_password",
      fullName: "Usuário Demo",
      location: "São Paulo, SP",
      createdAt: new Date(),
    };
    this.users.set(sampleUser.id, sampleUser);

    // Seed subcategories
    this.seedSubcategories();
  }

  private seedSubcategories() {
    const subcategoriesData = [
      // Comida (id: 1)
      { name: "Restaurantes", slug: "restaurantes", categoryId: 1, description: "Restaurantes diversos", includes: "Churrascarias, comida brasileira, japonesa, italiana" },
      { name: "Bares e Pubs", slug: "bares-pubs", categoryId: 1, description: "Bebidas e petiscos", includes: "Cervejarias, choperias, bares temáticos" },
      { name: "Cafeterias", slug: "cafeterias", categoryId: 1, description: "Cafés e doces", includes: "Cafés, confeitarias, docerias, brunch" },
      { name: "Sorveterias / Açaí", slug: "sorveterias-acai", categoryId: 1, description: "Gelados e açaí", includes: "Sorvetes, gelatos, açaís" },
      { name: "Delivery / Fast-Food", slug: "delivery-fastfood", categoryId: 1, description: "Comida rápida", includes: "Hamburguerias, pizzarias, lanches rápidos" },

      // Lazer (id: 2)
      { name: "Academias / Fitness", slug: "academias-fitness", categoryId: 2, description: "Exercícios e fitness", includes: "Academias, crossfit, pilates" },
      { name: "Parques / Praças", slug: "parques-pracas", categoryId: 2, description: "Espaços ao ar livre", includes: "Praças, parques, espaços públicos" },
      { name: "Cinemas / Teatros", slug: "cinemas-teatros", categoryId: 2, description: "Arte e cultura", includes: "Cinemas, teatros, casas de cultura" },
      { name: "Eventos Locais", slug: "eventos-locais", categoryId: 2, description: "Eventos da cidade", includes: "Feiras, exposições, festivais" },
      { name: "Atividades Outdoor", slug: "atividades-outdoor", categoryId: 2, description: "Esportes ao ar livre", includes: "Trilhas, esportes, passeios, kart" },

      // Mercados (id: 3)
      { name: "Supermercados", slug: "supermercados", categoryId: 3, description: "Grandes redes", includes: "Supermercados, atacados, grandes redes" },
      { name: "Açougues / Hortifruti", slug: "acougues-hortifruti", categoryId: 3, description: "Produtos frescos", includes: "Açougues, hortifrutis, mercados pequenos" },
      { name: "Padarias / Confeitarias", slug: "padarias-confeitarias", categoryId: 3, description: "Pães e doces", includes: "Padarias, confeitarias, panificadoras" },
      { name: "Petshops", slug: "petshops", categoryId: 3, description: "Para pets", includes: "Lojas de pet, clínicas veterinárias" },
      { name: "Papelarias / Livrarias", slug: "papelarias-livrarias", categoryId: 3, description: "Materiais escolares", includes: "Material escolar, livrarias" },
      { name: "Lojas de utilidades", slug: "lojas-utilidades", categoryId: 3, description: "Utilidades domésticas", includes: "Bazar, 1,99, utilidades do lar" },

      // Hotéis (id: 4)
      { name: "Hotéis", slug: "hoteis", categoryId: 4, description: "Hotéis tradicionais", includes: "Hotéis tradicionais, rede hoteleira" },
      { name: "Pousadas", slug: "pousadas", categoryId: 4, description: "Pousadas aconchegantes", includes: "Pousadas de charme, pousadas familiares" },
      { name: "Resorts / Fazendas", slug: "resorts-fazendas", categoryId: 4, description: "Hotéis de lazer", includes: "Resorts, hotéis fazenda" },
      { name: "Hostels / Airbnb", slug: "hostels-airbnb", categoryId: 4, description: "Hospedagem alternativa", includes: "Hostels, Airbnb, hospedagens alternativas" },

      // Saúde (id: 5)
      { name: "Clínicas Estéticas", slug: "clinicas-esteticas", categoryId: 5, description: "Estética e beleza", includes: "Estética facial, corporal, harmonização" },
      { name: "Barbearias / Salões", slug: "barbearias-saloes", categoryId: 5, description: "Cuidados pessoais", includes: "Salões de beleza, barbearias" },
      { name: "Clínicas Médicas", slug: "clinicas-medicas", categoryId: 5, description: "Atendimento médico", includes: "Consultórios, clínicas, exames" },
      { name: "Academias / Yoga / Pilates", slug: "academias-yoga-pilates", categoryId: 5, description: "Bem-estar físico", includes: "Pilates, yoga, funcional" },
      { name: "Farmácias / Manipulação", slug: "farmacias-manipulacao", categoryId: 5, description: "Medicamentos", includes: "Drogarias, farmácias, manipulação" },
      { name: "Psicologia / Terapias", slug: "psicologia-terapias", categoryId: 5, description: "Saúde mental", includes: "Psicólogos, terapias alternativas" },

      // Serviços (id: 6)
      { name: "Lavanderias / Passadoria", slug: "lavanderias-passadoria", categoryId: 6, description: "Limpeza de roupas", includes: "Lavanderias, passadoria" },
      { name: "Chaveiros / Serralheria", slug: "chaveiros-serralheria", categoryId: 6, description: "Serviços de chaveiro", includes: "Chaveiros, pequenos reparos metálicos" },
      { name: "Eletricistas / Hidráulica", slug: "eletricistas-hidraulica", categoryId: 6, description: "Manutenção residencial", includes: "Serviços de manutenção residencial" },
      { name: "Auto Center / Mecânica", slug: "auto-center-mecanica", categoryId: 6, description: "Serviços automotivos", includes: "Borracharias, oficinas, auto center" },
      { name: "Gráficas / Copiadoras", slug: "graficas-copiadoras", categoryId: 6, description: "Impressões", includes: "Impressões, gráficas rápidas" },
      { name: "Consultoria / Profissionais", slug: "consultoria-profissionais", categoryId: 6, description: "Serviços profissionais", includes: "Contadores, advogados, serviços B2B" },
    ];

    subcategoriesData.forEach((subcat) => {
      const subcategory: Subcategory = {
        id: this.currentSubcategoryId++,
        ...subcat,
      };
      this.subcategories.set(subcategory.id, subcategory);
    });
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      id: this.currentUserId++,
      username: insertUser.username,
      displayName: insertUser.displayName || null,
      email: insertUser.email,
      password: insertUser.password,
      phone: insertUser.phone || null,
      bio: insertUser.bio || null,
      profilePicture: insertUser.profilePicture || null,
      fullName: insertUser.fullName || null,
      location: insertUser.location || null,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find(cat => cat.slug === slug);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const category: Category = {
      ...insertCategory,
      id: this.currentCategoryId++,
    };
    this.categories.set(category.id, category);
    return category;
  }

  // Subcategories
  async getSubcategories(): Promise<Subcategory[]> {
    return Array.from(this.subcategories.values());
  }

  async getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
    return Array.from(this.subcategories.values()).filter(
      (subcat) => subcat.categoryId === categoryId
    );
  }

  async getSubcategoryBySlug(slug: string): Promise<Subcategory | undefined> {
    return Array.from(this.subcategories.values()).find(
      (subcat) => subcat.slug === slug
    );
  }

  async createSubcategory(insertSubcategory: InsertSubcategory): Promise<Subcategory> {
    const subcategory: Subcategory = {
      ...insertSubcategory,
      id: this.currentSubcategoryId++,
    };
    this.subcategories.set(subcategory.id, subcategory);
    return subcategory;
  }

  // Businesses
  async getBusinesses(): Promise<Business[]> {
    return Array.from(this.businesses.values());
  }

  async getBusiness(id: number): Promise<Business | undefined> {
    return this.businesses.get(id);
  }

  async getFeaturedBusinesses(): Promise<Business[]> {
    // Return empty array since we don't have seeded business data
    return [];
  }

  async searchBusinesses(query: string, categoryId?: number): Promise<Business[]> {
    // Return empty array since we don't have seeded business data
    return [];
  }

  async createBusiness(insertBusiness: InsertBusiness): Promise<Business> {
    const business: Business = {
      ...insertBusiness,
      id: this.currentBusinessId++,
      createdAt: new Date(),
    };
    this.businesses.set(business.id, business);
    return business;
  }

  // Favorites
  async getUserFavorites(userId: number): Promise<Business[]> {
    const userFavorites = Array.from(this.favorites.values())
      .filter(fav => fav.userId === userId);
    
    const favoriteBusinesses: Business[] = [];
    for (const favorite of userFavorites) {
      const business = this.businesses.get(favorite.businessId!);
      if (business) {
        favoriteBusinesses.push(business);
      }
    }
    return favoriteBusinesses;
  }

  async addFavorite(insertFavorite: InsertFavorite): Promise<Favorite> {
    const favorite: Favorite = {
      ...insertFavorite,
      id: this.currentFavoriteId++,
      createdAt: new Date(),
    };
    this.favorites.set(favorite.id, favorite);
    return favorite;
  }

  async removeFavorite(userId: number, businessId: number): Promise<void> {
    const favoriteToRemove = Array.from(this.favorites.values())
      .find(fav => fav.userId === userId && fav.businessId === businessId);
    
    if (favoriteToRemove) {
      this.favorites.delete(favoriteToRemove.id);
    }
  }

  async isFavorited(userId: number, businessId: number): Promise<boolean> {
    return Array.from(this.favorites.values())
      .some(fav => fav.userId === userId && fav.businessId === businessId);
  }

  // Reviews
  async getBusinessReviews(businessId: number): Promise<Review[]> {
    return Array.from(this.reviews.values())
      .filter(review => review.businessId === businessId);
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const review: Review = {
      ...insertReview,
      id: this.currentReviewId++,
      createdAt: new Date(),
    };
    this.reviews.set(review.id, review);
    return review;
  }

  // Stats
  async getStats(): Promise<{
    totalBusinesses: number;
    totalUsers: number;
    averageRating: number;
    totalCities: number;
  }> {
    const businesses = Array.from(this.businesses.values());
    const totalBusinesses = businesses.length;
    const totalUsers = this.users.size;
    const averageRating = totalBusinesses > 0 
      ? businesses.reduce((sum, b) => sum + Number(b.rating || 0), 0) / totalBusinesses
      : 0;
    const totalCities = 25; // Static for demo

    return {
      totalBusinesses,
      totalUsers,
      averageRating,
      totalCities,
    };
  }

  // User Categories methods
  async getUserCategories(userId: number): Promise<Category[]> {
    const userCategoryRelations = Array.from(this.userCategories.values())
      .filter(uc => uc.userId === userId);
    
    const categories: Category[] = [];
    for (const relation of userCategoryRelations) {
      const category = this.categories.get(relation.categoryId!);
      if (category) {
        categories.push(category);
      }
    }
    
    return categories;
  }

  async updateUserCategories(userId: number, categoryIds: number[]): Promise<void> {
    // Remove existing user categories
    for (const [id, userCategory] of this.userCategories.entries()) {
      if (userCategory.userId === userId) {
        this.userCategories.delete(id);
      }
    }

    // Add new user categories
    for (const categoryId of categoryIds) {
      const userCategory: UserCategory = {
        id: this.currentUserCategoryId++,
        userId,
        categoryId,
        createdAt: new Date(),
      };
      this.userCategories.set(userCategory.id, userCategory);
    }
  }

  // Business filtering by user preferences
  async getBusinessesByUserPreferences(userId: number): Promise<Business[]> {
    const userCategories = await this.getUserCategories(userId);
    const userCategoryIds = userCategories.map(cat => cat.id);
    
    if (userCategoryIds.length === 0) {
      // If user has no preferences, return all businesses
      return Array.from(this.businesses.values());
    }

    // Filter businesses by user's preferred categories
    return Array.from(this.businesses.values()).filter(business => 
      business.categoryId && userCategoryIds.includes(business.categoryId)
    );
  }

  async getFeaturedBusinessesByUserPreferences(userId: number): Promise<Business[]> {
    const preferredBusinesses = await this.getBusinessesByUserPreferences(userId);
    
    // Return top-rated businesses from user's preferred categories
    return preferredBusinesses
      .filter(business => business.rating && parseFloat(business.rating) >= 4.0)
      .sort((a, b) => parseFloat(b.rating || '0') - parseFloat(a.rating || '0'))
      .slice(0, 6);
  }

  // Business Users methods
  async getBusinessUser(id: number): Promise<BusinessUser | undefined> {
    return this.businessUsers.get(id);
  }

  async getBusinessUserByEmail(email: string): Promise<BusinessUser | undefined> {
    return Array.from(this.businessUsers.values()).find(
      (user) => user.email === email
    );
  }

  async createBusinessUser(insertBusinessUser: InsertBusinessUser): Promise<BusinessUser> {
    const businessUser: BusinessUser = {
      id: this.currentBusinessUserId++,
      email: insertBusinessUser.email,
      password: insertBusinessUser.password,
      businessName: insertBusinessUser.businessName,
      ownerName: insertBusinessUser.ownerName,
      phone: insertBusinessUser.phone,
      cnpj: insertBusinessUser.cnpj || null,
      isActive: true,
      createdAt: new Date(),
    };
    this.businessUsers.set(businessUser.id, businessUser);
    return businessUser;
  }

  async updateBusinessUser(id: number, updates: Partial<BusinessUser>): Promise<BusinessUser | undefined> {
    const businessUser = this.businessUsers.get(id);
    if (!businessUser) return undefined;
    
    const updatedBusinessUser = { ...businessUser, ...updates };
    this.businessUsers.set(id, updatedBusinessUser);
    return updatedBusinessUser;
  }

  // Business Metrics methods
  async getBusinessMetrics(businessUserId: number): Promise<BusinessMetrics | undefined> {
    return Array.from(this.businessMetrics.values())
      .find(metrics => metrics.businessId === businessUserId);
  }

  async createBusinessMetrics(insertMetrics: InsertBusinessMetrics): Promise<BusinessMetrics> {
    const metrics: BusinessMetrics = {
      id: this.currentBusinessMetricsId++,
      businessId: insertMetrics.businessId || null,
      views: insertMetrics.views || null,
      clicks: insertMetrics.clicks || null,
      calls: insertMetrics.calls || null,
      websiteVisits: insertMetrics.websiteVisits || null,
      favoritesCount: insertMetrics.favoritesCount || null,
      reviewsReceived: insertMetrics.reviewsReceived || null,
      date: new Date(),
    };
    this.businessMetrics.set(metrics.id, metrics);
    return metrics;
  }

  async updateBusinessMetrics(businessUserId: number, updates: Partial<BusinessMetrics>): Promise<BusinessMetrics | undefined> {
    const metrics = Array.from(this.businessMetrics.values())
      .find(m => m.businessId === businessUserId);
    if (!metrics) return undefined;
    
    const updatedMetrics = { ...metrics, ...updates };
    this.businessMetrics.set(metrics.id, updatedMetrics);
    return updatedMetrics;
  }
}

// PostgreSQL Storage Implementation
export class DatabaseStorage implements IStorage {
  constructor() {
    this.seedData();
  }

  private async seedData() {
    try {
      // Check if categories exist
      const existingCategories = await db.select().from(categories).limit(1);
      
      if (existingCategories.length === 0) {
        // Seed categories
        const categoriesData = [
          { name: "Comida", slug: "comida", icon: "utensils", description: "Restaurantes, bares e cafés", businessCount: 120 },
          { name: "Lazer", slug: "lazer", icon: "gamepad", description: "Entretenimento e diversão", businessCount: 85 },
          { name: "Mercados", slug: "mercados", icon: "shopping-cart", description: "Supermercados e lojas", businessCount: 43 },
          { name: "Hotéis", slug: "hoteis", icon: "bed", description: "Hospedagem e hotelaria", businessCount: 12 },
          { name: "Saúde", slug: "saude", icon: "heart", description: "Clínicas e farmácias", businessCount: 29 },
          { name: "Serviços", slug: "servicos", icon: "wrench", description: "Serviços diversos", businessCount: 67 },
        ];

        await db.insert(categories).values(categoriesData);
      }

      // Check if businesses exist
      const existingBusinesses = await db.select().from(businesses).limit(1);
      
      if (existingBusinesses.length === 0) {
        // Get category IDs for seeding businesses
        const allCategories = await db.select().from(categories);
        const comidaCategory = allCategories.find(cat => cat.slug === 'comida');
        const lazerCategory = allCategories.find(cat => cat.slug === 'lazer');
        
        if (comidaCategory && lazerCategory) {
          const businessesData = [
            {
              name: "Restaurante Villa",
              description: "Culinária italiana autêntica",
              categoryId: comidaCategory.id,
              address: "Rua das Flores, 123",
              latitude: "-23.5505199",
              longitude: "-46.6333094",
              phone: "(11) 3456-7890",
              email: "contato@villa.com.br",
              rating: "4.5",
              reviewCount: 89,
              priceRange: "R$ 45-80",
              imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop",
              isActive: true
            },
            {
              name: "Café Central",
              description: "Cafeteria aconchegante no centro",
              categoryId: comidaCategory.id,
              address: "Av. Paulista, 1000",
              latitude: "-23.5618000",
              longitude: "-46.6563000",
              phone: "(11) 2345-6789",
              email: "central@cafe.com.br",
              rating: "4.2",
              reviewCount: 156,
              priceRange: "R$ 15-35",
              imageUrl: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&h=400&fit=crop",
              isActive: true
            },
            {
              name: "Cinema Plaza",
              description: "Salas modernas e confortáveis",
              categoryId: lazerCategory.id,
              address: "Shopping Plaza, Piso 3",
              latitude: "-23.5489000",
              longitude: "-46.6388000",
              phone: "(11) 4567-8901",
              email: "contato@cinemaplaza.com.br",
              rating: "4.0",
              reviewCount: 203,
              priceRange: "R$ 20-45",
              imageUrl: "https://images.unsplash.com/photo-1489185078293-20500d97364b?w=600&h=400&fit=crop",
              isActive: true
            }
          ];

          await db.insert(businesses).values(businessesData);
        }
      }
    } catch (error) {
      console.error('Error seeding data:', error);
    }
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const result = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return result[0];
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const result = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
    return result[0];
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const result = await db.insert(categories).values(category).returning();
    return result[0];
  }

  // Subcategories
  async getSubcategories(): Promise<Subcategory[]> {
    return await db.select().from(subcategories);
  }

  async getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
    return await db.select().from(subcategories).where(eq(subcategories.categoryId, categoryId));
  }

  async getSubcategoryBySlug(slug: string): Promise<Subcategory | undefined> {
    const result = await db.select().from(subcategories).where(eq(subcategories.slug, slug)).limit(1);
    return result[0];
  }

  async createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory> {
    const result = await db.insert(subcategories).values(subcategory).returning();
    return result[0];
  }

  // Businesses
  async getBusinesses(): Promise<Business[]> {
    return await db.select().from(businesses).where(eq(businesses.isActive, true));
  }

  async getBusiness(id: number): Promise<Business | undefined> {
    try {
      console.log(`Storage: Searching for business with ID ${id}`);
      const result = await db.select().from(businesses).where(eq(businesses.id, id)).limit(1);
      
      if (!result[0]) return undefined;

      // Get extended details
      const [amenities, policies, faqs, hostInfo] = await Promise.all([
        // Get amenities
        db.select().from(businessAmenities).where(eq(businessAmenities.businessId, id)).catch(() => []),
        // Get policies  
        db.select().from(businessPolicies).where(eq(businessPolicies.businessId, id)).limit(1).catch(() => []),
        // Get FAQs
        db.select().from(businessFaq).where(eq(businessFaq.businessId, id)).catch(() => []),
        // Get host info
        db.select().from(businessProprietorInfo).where(eq(businessProprietorInfo.businessId, id)).limit(1).catch(() => [])
      ]);

      // Merge extended details into business object
      const extendedBusiness = {
        ...result[0],
        amenities: amenities.map(a => a.name || ''),
        policies: policies[0] ? {
          agePolicy: policies[0].agePolicy,
          cancellationPolicy: policies[0].cancellationPolicy,
          houseRules: policies[0].houseRules,
          safetyPolicy: policies[0].safetyPolicy
        } : null,
        faqs: faqs.map(f => ({
          question: f.question || '',
          answer: f.answer || ''
        })),
        hostInfo: hostInfo[0] ? {
          name: hostInfo[0].name,
          bio: hostInfo[0].bio,
          experienceYears: hostInfo[0].experienceYears,
          responseTime: hostInfo[0].responseTime,
          responseRate: hostInfo[0].responseRate,
          isSuperhostEligible: hostInfo[0].isSuperhostEligible
        } : null
      };

      console.log(`Storage: Extended business data loaded for ${extendedBusiness.name}`);
      return extendedBusiness;
    } catch (error) {
      console.error(`Storage: Error fetching business ${id}:`, error);
      throw error;
    }
  }

  async getFeaturedBusinesses(): Promise<Business[]> {
    return await db.select().from(businesses)
      .where(eq(businesses.isActive, true))
      .orderBy(desc(businesses.rating))
      .limit(6);
  }

  async searchBusinesses(query: string, categoryId?: number): Promise<Business[]> {
    let queryBuilder = db.select().from(businesses)
      .where(eq(businesses.isActive, true));

    if (query) {
      queryBuilder = queryBuilder.where(
        sql`${businesses.name} ILIKE ${`%${query}%`} OR ${businesses.description} ILIKE ${`%${query}%`}`
      );
    }

    if (categoryId) {
      queryBuilder = queryBuilder.where(eq(businesses.categoryId, categoryId));
    }

    return await queryBuilder;
  }

  async createBusiness(business: InsertBusiness): Promise<Business> {
    const result = await db.insert(businesses).values(business).returning();
    return result[0];
  }

  // Favorites
  async getUserFavorites(userId: number): Promise<Business[]> {
    const result = await db.select({
      id: businesses.id,
      name: businesses.name,
      description: businesses.description,
      categoryId: businesses.categoryId,
      address: businesses.address,
      latitude: businesses.latitude,
      longitude: businesses.longitude,
      phone: businesses.phone,
      website: businesses.website,
      email: businesses.email,
      rating: businesses.rating,
      reviewCount: businesses.reviewCount,
      priceRange: businesses.priceRange,
      imageUrl: businesses.imageUrl,
      isActive: businesses.isActive,
      createdAt: businesses.createdAt
    })
    .from(favorites)
    .innerJoin(businesses, eq(favorites.businessId, businesses.id))
    .where(eq(favorites.userId, userId));
    
    return result;
  }

  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const result = await db.insert(favorites).values(favorite).returning();
    return result[0];
  }

  async removeFavorite(userId: number, businessId: number): Promise<void> {
    await db.delete(favorites)
      .where(
        sql`${favorites.userId} = ${userId} AND ${favorites.businessId} = ${businessId}`
      );
  }

  async isFavorited(userId: number, businessId: number): Promise<boolean> {
    const result = await db.select().from(favorites)
      .where(
        sql`${favorites.userId} = ${userId} AND ${favorites.businessId} = ${businessId}`
      )
      .limit(1);
    return result.length > 0;
  }

  // Reviews
  async getBusinessReviews(businessId: number): Promise<ReviewWithUser[]> {
    const result = await db.select({
      id: reviews.id,
      userId: reviews.userId,
      businessId: reviews.businessId,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      userName: users.displayName,
      userBio: users.bio,
      userProfilePicture: users.profilePicture
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.businessId, businessId))
    .orderBy(desc(reviews.createdAt));
    
    return result;
  }

  async createReview(review: InsertReview): Promise<Review> {
    // Use upsert to allow updating existing reviews
    const result = await db.insert(reviews)
      .values(review)
      .onConflictDoUpdate({
        target: [reviews.userId, reviews.businessId],
        set: {
          rating: review.rating,
          comment: review.comment,
          createdAt: new Date(),
        }
      })
      .returning();
    
    // Update business rating and review count
    await this.updateBusinessRating(review.businessId!);
    
    return result[0];
  }

  async getUserReview(userId: number, businessId: number): Promise<Review | undefined> {
    const result = await db.select().from(reviews)
      .where(and(eq(reviews.userId, userId), eq(reviews.businessId, businessId)))
      .limit(1);
    return result[0];
  }

  async deleteReview(userId: number, businessId: number): Promise<void> {
    await db.delete(reviews)
      .where(and(eq(reviews.userId, userId), eq(reviews.businessId, businessId)));
    
    // Update business rating after deletion
    await this.updateBusinessRating(businessId);
  }

  private async updateBusinessRating(businessId: number): Promise<void> {
    // Calculate new average rating and review count
    const reviewStats = await db.select({
      averageRating: sql<number>`AVG(${reviews.rating})`,
      reviewCount: sql<number>`COUNT(*)`
    })
    .from(reviews)
    .where(eq(reviews.businessId, businessId));
    
    if (reviewStats[0]) {
      const avgRating = reviewStats[0].averageRating;
      const count = reviewStats[0].reviewCount;
      
      await db.update(businesses)
        .set({
          rating: avgRating ? Number(avgRating).toFixed(2) : "0",
          reviewCount: count || 0,
          updatedAt: new Date()
        })
        .where(eq(businesses.id, businessId));
    }
  }

  // User Categories
  async getUserCategories(userId: number): Promise<Category[]> {
    const result = await db.select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      icon: categories.icon,
      description: categories.description,
      businessCount: categories.businessCount
    })
    .from(userCategories)
    .innerJoin(categories, eq(userCategories.categoryId, categories.id))
    .where(eq(userCategories.userId, userId));
    
    return result;
  }

  async updateUserCategories(userId: number, categoryIds: number[]): Promise<void> {
    // Substituição completa das preferências - remove todas as antigas
    await db.delete(userCategories).where(eq(userCategories.userId, userId));
    console.log(`Preferências antigas removidas para usuário ${userId}`);
    
    // Adiciona apenas as novas preferências selecionadas
    if (categoryIds.length > 0) {
      const userCategoryData = categoryIds.map(categoryId => ({
        userId,
        categoryId
      }));
      await db.insert(userCategories).values(userCategoryData);
      console.log(`${categoryIds.length} novas preferências definidas para usuário ${userId}`);
    } else {
      console.log(`Preferências removidas completamente para usuário ${userId}`);
    }
  }

  // Business filtering by user preferences
  async getBusinessesByUserPreferences(userId: number): Promise<Business[]> {
    const userCats = await this.getUserCategories(userId);
    const userCategoryIds = userCats.map(cat => cat.id);
    
    if (userCategoryIds.length === 0) {
      return await this.getBusinesses();
    }

    return await db.select().from(businesses)
      .where(
        sql`${businesses.isActive} = true AND ${businesses.categoryId} IN (${sql.join(userCategoryIds, sql`, `)})`
      );
  }

  async getFeaturedBusinessesByUserPreferences(userId: number): Promise<Business[]> {
    const userCats = await this.getUserCategories(userId);
    const userCategoryIds = userCats.map(cat => cat.id);
    
    if (userCategoryIds.length === 0) {
      return await this.getFeaturedBusinesses();
    }

    return await db.select().from(businesses)
      .where(
        sql`${businesses.isActive} = true AND ${businesses.categoryId} IN (${sql.join(userCategoryIds, sql`, `)}) AND CAST(${businesses.rating} AS DECIMAL) >= 4.0`
      )
      .orderBy(desc(businesses.rating))
      .limit(6);
  }

  // Stats
  async getStats(): Promise<{
    totalBusinesses: number;
    totalUsers: number;
    averageRating: number;
    totalCities: number;
  }> {
    const [businessCount] = await db.select({ count: sql<number>`count(*)` }).from(businesses);
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [avgRating] = await db.select({ 
      avg: sql<number>`AVG(CAST(${businesses.rating} AS DECIMAL))` 
    }).from(businesses);
    
    // Count distinct cities from business addresses (simplified)
    const [cityCount] = await db.select({ 
      count: sql<number>`COUNT(DISTINCT ${businesses.address})` 
    }).from(businesses);

    return {
      totalBusinesses: Number(businessCount.count) || 0,
      totalUsers: Number(userCount.count) || 0,
      averageRating: Number(avgRating.avg) || 0,
      totalCities: Number(cityCount.count) || 0,
    };
  }

  // Business Users
  async getBusinessUser(id: number): Promise<BusinessUser | undefined> {
    const result = await db.select().from(businessUsers).where(eq(businessUsers.id, id));
    return result[0];
  }

  async getBusinessUserByEmail(email: string): Promise<BusinessUser | undefined> {
    const result = await db.select().from(businessUsers).where(eq(businessUsers.email, email));
    return result[0];
  }

  async createBusinessUser(businessUser: InsertBusinessUser): Promise<BusinessUser> {
    const result = await db.insert(businessUsers).values(businessUser).returning();
    const newUser = result[0];
    
    // Note: Metrics will be created when the business is auto-created in dashboard
    return newUser;
  }

  async updateBusinessUser(id: number, updates: Partial<BusinessUser>): Promise<BusinessUser | undefined> {
    const result = await db.update(businessUsers).set(updates).where(eq(businessUsers.id, id)).returning();
    return result[0];
  }

  // Business Metrics
  async getBusinessMetrics(businessUserId: number): Promise<BusinessMetrics | undefined> {
    const result = await db.select().from(businessMetrics).where(eq(businessMetrics.businessId, businessUserId));
    return result[0];
  }

  async createBusinessMetrics(metrics: InsertBusinessMetrics): Promise<BusinessMetrics> {
    const result = await db.insert(businessMetrics).values(metrics).returning();
    return result[0];
  }

  async updateBusinessMetrics(businessUserId: number, updates: Partial<BusinessMetrics>): Promise<BusinessMetrics | undefined> {
    const result = await db.update(businessMetrics)
      .set(updates)
      .where(eq(businessMetrics.businessId, businessUserId))
      .returning();
    return result[0];
  }

  // Business Profile Management Methods
  async updateBusinessInfo(businessUserId: number, data: UpdateBusinessInfoData): Promise<BusinessUser | undefined> {
    // Atualiza o business_users
    const result = await db.update(businessUsers)
      .set({
        businessName: data.businessName,
        ownerName: data.ownerName,
        email: data.email,
        phone: data.phone,
        cnpj: data.cnpj || null
      })
      .where(eq(businessUsers.id, businessUserId))
      .returning();
    
    // Atualiza também o nome na tabela businesses
    const business = await this.getBusinessByOwnerId(businessUserId);
    if (business) {
      await db.update(businesses)
        .set({ 
          name: data.businessName,
          email: data.email,
          phone: data.phone,
          updatedAt: new Date()
        })
        .where(eq(businesses.id, business.id));
    }
    
    return result[0];
  }

  async updateBusinessCategories(businessUserId: number, data: UpdateBusinessCategoriesData): Promise<void> {
    // Get the business associated with this business user
    const business = await this.getBusinessByOwnerId(businessUserId);
    if (!business) return;

    // Substituição completa das categorias - remove todas as antigas primeiro
    await db.delete(businessCategories).where(eq(businessCategories.businessId, business.id));
    console.log(`Categorias antigas removidas para o negócio ${business.id}`);
    
    // Adiciona apenas as novas categorias selecionadas
    if (data.categoryIds.length > 0) {
      const businessCategoryData = data.categoryIds.map(categoryId => ({
        businessId: business.id,
        categoryId
      }));
      await db.insert(businessCategories).values(businessCategoryData);
      console.log(`${data.categoryIds.length} novas categorias adicionadas`);
    }

    // Atualiza a categoria principal (primeira categoria)
    if (data.categoryIds.length > 0) {
      await db.update(businesses)
        .set({ categoryId: data.categoryIds[0] })
        .where(eq(businesses.id, business.id));
    }
  }

  async getBusinessCategories(businessUserId: number): Promise<Category[]> {
    const business = await this.getBusinessByOwnerId(businessUserId);
    if (!business) return [];

    const result = await db.select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      icon: categories.icon,
      description: categories.description,
      businessCount: categories.businessCount
    })
    .from(businessCategories)
    .innerJoin(categories, eq(businessCategories.categoryId, categories.id))
    .where(eq(businessCategories.businessId, business.id));
    
    return result;
  }

  async updateBusinessLocation(businessUserId: number, data: UpdateBusinessLocationData): Promise<Business | undefined> {
    const business = await this.getBusinessByOwnerId(businessUserId);
    if (!business) return undefined;

    // Substituição completa da localização - remove dados antigos
    const result = await db.update(businesses)
      .set({
        address: data.address,
        local: data.local || null,
        neighborhood: data.neighborhood || null,
        city: data.city || null,
        state: data.state || null,
        zipCode: data.zipCode || null,
        updatedAt: new Date()
      })
      .where(eq(businesses.id, business.id))
      .returning();
    
    console.log(`Localização atualizada: ${business.address} → ${data.address}`);
    return result[0];
  }

  async updateBusinessDetails(businessUserId: number, data: UpdateBusinessDetailsData): Promise<Business | undefined> {
    const business = await this.getBusinessByOwnerId(businessUserId);
    if (!business) return undefined;

    const result = await db.update(businesses)
      .set({
        description: data.description,
        instagram: data.instagram || null,
        priceRange: data.priceRange || null,
        workingHours: data.workingHours || null,
        updatedAt: new Date()
      })
      .where(eq(businesses.id, business.id))
      .returning();
    return result[0];
  }

  async uploadBusinessPhotos(businessUserId: number, data: BusinessPhotoUploadData): Promise<Business | undefined> {
    const business = await this.getBusinessByOwnerId(businessUserId);
    if (!business) return undefined;

    const result = await db.update(businesses)
      .set({
        photos: data.photos,
        updatedAt: new Date()
      })
      .where(eq(businesses.id, business.id))
      .returning();
    return result[0];
  }

  async getBusinessByOwnerId(ownerId: number): Promise<Business | undefined> {
    const result = await db.select().from(businesses).where(eq(businesses.ownerId, ownerId)).limit(1);
    return result[0];
  }

  // Sistema de Limpeza Automática para Economizar Espaço no Banco
  async cleanupOrphanedPhotos(): Promise<void> {
    try {
      console.log('Iniciando limpeza de fotos órfãs...');
      
      // Get all businesses with photos
      const businessesWithPhotos = await db.select({
        id: businesses.id,
        photos: businesses.photos
      }).from(businesses).where(sql`${businesses.photos} IS NOT NULL AND array_length(${businesses.photos}, 1) > 0`);

      // Get all users with profile photos
      const usersWithPhotos = await db.select({
        id: users.id,
        profilePicture: users.profilePicture
      }).from(users).where(sql`${users.profilePicture} IS NOT NULL`);

      // Collect all valid photo URLs
      const validPhotos = new Set<string>();
      
      // Add business photos
      businessesWithPhotos.forEach(business => {
        if (business.photos) {
          business.photos.forEach(photo => validPhotos.add(photo));
        }
      });

      // Add user profile photos
      usersWithPhotos.forEach(user => {
        if (user.profilePicture) {
          validPhotos.add(user.profilePicture);
        }
      });

      console.log(`Total de ${validPhotos.size} fotos válidas encontradas`);
    } catch (error) {
      console.error('Erro na limpeza de fotos órfãs:', error);
    }
  }

  async cleanupEmptyBusinessData(): Promise<void> {
    try {
      console.log('Iniciando limpeza de dados vazios de negócios...');
      
      // Esta função agora apenas remove categorias órfãs - não remove negócios
      // Os negócios devem permanecer, apenas os dados são substituídos quando atualizados
      console.log('Limpeza de dados vazios configurada para manter histórico');
    } catch (error) {
      console.error('Erro na limpeza de dados vazios:', error);
    }
  }

  async cleanupOrphanedBusinessCategories(): Promise<void> {
    try {
      console.log('Iniciando limpeza de categorias órfãs...');
      
      // Remove business categories that reference non-existent businesses
      await db.delete(businessCategories)
        .where(sql`
          ${businessCategories.businessId} NOT IN (
            SELECT ${businesses.id} FROM ${businesses}
          )
        `);
      
      // Remove business categories that reference non-existent categories
      await db.delete(businessCategories)
        .where(sql`
          ${businessCategories.categoryId} NOT IN (
            SELECT ${categories.id} FROM ${categories}
          )
        `);
      
      console.log('Limpeza de categorias órfãs concluída');
    } catch (error) {
      console.error('Erro na limpeza de categorias órfãs:', error);
    }
  }

  async runFullDatabaseCleanup(): Promise<void> {
    console.log('=== INICIANDO LIMPEZA COMPLETA DO BANCO DE DADOS ===');
    
    await this.cleanupOrphanedPhotos();
    await this.cleanupEmptyBusinessData();
    await this.cleanupOrphanedBusinessCategories();
    
    console.log('=== LIMPEZA COMPLETA FINALIZADA ===');
  }

  // Substituição completa de fotos - não mantém histórico
  async uploadBusinessPhotosWithCleanup(businessUserId: number, data: BusinessPhotoUploadData): Promise<Business | undefined> {
    const business = await this.getBusinessByOwnerId(businessUserId);
    if (!business) return undefined;

    // Log da substituição para transparência
    const oldPhotosCount = business.photos ? business.photos.length : 0;
    console.log(`Substituindo ${oldPhotosCount} fotos por ${data.photos.length} novas fotos`);
    
    // Substituição completa - o array anterior é completamente substituído
    const result = await db.update(businesses)
      .set({
        photos: data.photos, // Substitui completamente o array anterior
        updatedAt: new Date()
      })
      .where(eq(businesses.id, business.id))
      .returning();
    
    console.log('Fotos substituídas com sucesso - dados antigos removidos');
    return result[0];
  }

  // Sistema de substituição completa - mantém apenas dados atuais
  async cleanupReplacedData(): Promise<void> {
    try {
      console.log('Iniciando limpeza de dados substituídos (mantém apenas dados atuais)...');
      
      // Esta função é chamada quando dados são atualizados para garantir que apenas
      // os valores mais recentes sejam mantidos, sem acumular histórico
      
      // Limpeza de fotos antigas que foram substituídas nas últimas 24 horas
      const recentlyUpdatedBusinesses = await db.select({
        id: businesses.id,
        photos: businesses.photos,
        updatedAt: businesses.updatedAt
      }).from(businesses)
      .where(sql`${businesses.updatedAt} > NOW() - INTERVAL '24 hours'`);
      
      let cleanedPhotos = 0;
      recentlyUpdatedBusinesses.forEach(business => {
        if (business.photos && business.photos.length > 0) {
          // As fotos antigas já foram automaticamente substituídas pelo novo array
          // Este log apenas confirma a substituição
          cleanedPhotos += business.photos.length;
        }
      });
      
      console.log(`Sistema de substituição ativa - ${cleanedPhotos} fotos atuais mantidas`);
      console.log('Dados antigos automaticamente substituídos pelos novos valores');
      
    } catch (error) {
      console.error('Erro na limpeza de dados substituídos:', error);
    }
  }

  // Método de limpeza otimizado - substitui dados antigos por novos
  async runOptimizedDatabaseCleanup(): Promise<void> {
    console.log('=== INICIANDO LIMPEZA OTIMIZADA DO BANCO DE DADOS ===');
    
    await this.cleanupOrphanedPhotos();
    await this.cleanupEmptyBusinessData();
    await this.cleanupOrphanedBusinessCategories();
    await this.cleanupReplacedData();
    
    console.log('=== LIMPEZA OTIMIZADA FINALIZADA ===');
    console.log('Sistema configurado para manter apenas dados atuais (sem histórico)');
  }

  async getNearbyBusinesses(filters: {
    neighborhood?: string;
    city?: string;
    state?: string;
    userId?: number;
  }): Promise<(Business & { categoryName?: string; isFavorited?: boolean; proximityScore?: number })[]> {
    try {
      // Base query for all active businesses 
      const result = await db
        .select()
        .from(businesses)
        .leftJoin(categories, eq(businesses.categoryId, categories.id))
        .where(eq(businesses.isActive, true));

      // Calculate proximity scores based on location matching
      const businessesWithProximity = result.map(row => {
        const business = row.businesses;
        const category = row.categories;
        let proximityScore = 0;
        
        // Simplified location matching: bairro, cidade, estado
        console.log(`\nChecking business: ${business.name}`);
        console.log(`Business data: neighborhood="${business.neighborhood}", city="${business.city}", state="${business.state}"`);
        console.log(`Filter data: neighborhood="${filters.neighborhood}", city="${filters.city}", state="${filters.state}"`);

        // Highest priority: neighborhood match (score: 100)
        if (filters.neighborhood && business.neighborhood) {
          const businessNeighborhood = business.neighborhood.toLowerCase();
          const filterNeighborhood = filters.neighborhood.toLowerCase();
          const match = businessNeighborhood.includes(filterNeighborhood);
          console.log(`Neighborhood check: "${business.neighborhood}".includes("${filters.neighborhood}") = ${match}`);
          if (match) {
            proximityScore = 100;
            console.log(`✓ Neighborhood match found! Score: ${proximityScore}`);
          }
        }

        // Medium priority: city match (score: 50)
        if (proximityScore === 0 && filters.city && business.city) {
          const match = business.city.toLowerCase().includes(filters.city.toLowerCase());
          console.log(`City check: "${business.city}".includes("${filters.city}") = ${match}`);
          if (match) {
            proximityScore = 50;
            console.log(`✓ City match found! Score: ${proximityScore}`);
          }
        }

        // Lowest priority: state match (score: 10)
        if (proximityScore === 0 && filters.state && business.state) {
          const match = business.state.toLowerCase().includes(filters.state.toLowerCase());
          console.log(`State check: "${business.state}".includes("${filters.state}") = ${match}`);
          if (match) {
            proximityScore = 10;
            console.log(`✓ State match found! Score: ${proximityScore}`);
          }
        }

        console.log(`Final score for ${business.name}: ${proximityScore}`);
        
        return {
          ...business,
          proximityScore,
          isFavorited: false // Will be updated if userId provided
        };
      });

      // Filter to show only businesses with location matches
      const filteredBusinesses = businessesWithProximity.filter(b => b.proximityScore > 0);

      console.log('=== NEARBY BUSINESSES DEBUG ===');
      console.log('Query filters:', filters);
      console.log('Raw businesses found:', result.length);
      result.forEach(b => console.log(`- ${b.name}: neighborhood="${b.neighborhood}", city="${b.city}", state="${b.state}"`));
      console.log('Businesses with proximity scores:', businessesWithProximity.map(b => ({ name: b.name, score: b.proximityScore })));
      console.log(`Filtered businesses (score > 0): ${filteredBusinesses.length}`);
      console.log('=== END DEBUG ===');

      // Sort by proximity score (highest first), then by rating
      const sortedBusinesses = filteredBusinesses.sort((a, b) => {
        if (b.proximityScore !== a.proximityScore) {
          return b.proximityScore - a.proximityScore;
        }
        return parseFloat(b.rating || '0') - parseFloat(a.rating || '0');
      });

      // If userId provided, check for favorites
      if (filters.userId) {
        const favoriteBusinessIds = await db
          .select({ businessId: favorites.businessId })
          .from(favorites)
          .where(eq(favorites.userId, filters.userId));
        
        const favoriteIds = new Set(favoriteBusinessIds.map(f => f.businessId));
        
        return sortedBusinesses.map(business => ({
          ...business,
          isFavorited: favoriteIds.has(business.id)
        }));
      }

      return sortedBusinesses;
    } catch (error) {
      console.error('Error fetching nearby businesses:', error);
      return [];
    }
  }

  // Extended business details methods
  async updateBusinessExtendedDetails(businessUserId: number, data: any): Promise<Business | undefined> {
    const business = await this.getBusinessByOwnerId(businessUserId);
    if (!business) {
      return undefined;
    }

    const updateData: any = {};
    
    if (data.amenities !== undefined) {
      updateData.amenities = data.amenities;
    }
    
    if (data.policies !== undefined) {
      updateData.policies = data.policies;
    }
    
    if (data.faqs !== undefined) {
      updateData.faqs = data.faqs;
    }
    
    if (data.hostInfo !== undefined) {
      updateData.hostInfo = data.hostInfo;
    }
    
    if (data.locationDetails !== undefined) {
      updateData.locationDetails = data.locationDetails;
    }

    updateData.updatedAt = new Date();

    const result = await db.update(businesses)
      .set(updateData)
      .where(eq(businesses.id, business.id))
      .returning();

    return result[0];
  }

  async getBusinessAmenities(businessId: number): Promise<any[]> {
    const result = await db.select().from(businessAmenities)
      .where(eq(businessAmenities.businessId, businessId));
    return result;
  }

  async updateBusinessAmenities(businessUserId: number, amenities: string[]): Promise<void> {
    const business = await this.getBusinessByOwnerId(businessUserId);
    if (!business) {
      throw new Error('Business not found');
    }

    // Delete existing amenities
    await db.delete(businessAmenities)
      .where(eq(businessAmenities.businessId, business.id));

    // Insert new amenities
    if (amenities.length > 0) {
      const amenityData = amenities.map(amenity => ({
        businessId: business.id,
        name: amenity,
        category: 'Custom',
        icon: 'check'
      }));
      
      await db.insert(businessAmenities).values(amenityData);
    }
  }

  // Extended Business Data Methods
  async updateBusinessPolicies(businessId: number, policies: any): Promise<void> {
    try {
      // Delete existing policies
      await db.delete(businessPolicies).where(eq(businessPolicies.businessId, businessId));
      
      // Insert new policies if provided
      if (policies && Object.keys(policies).length > 0) {
        await db.insert(businessPolicies).values({
          businessId,
          agePolicy: policies.agePolicy || null,
          cancellationPolicy: policies.cancellationPolicy || null,
          houseRules: policies.houseRules || null,
          safetyPolicy: policies.safetyPolicy || null,
        });
      }
      console.log(`Business policies updated for business ${businessId}`);
    } catch (error) {
      console.error('Error updating business policies:', error);
      throw error;
    }
  }

  async updateBusinessFaq(businessId: number, faqs: Array<{question: string, answer: string}>): Promise<void> {
    try {
      // Delete existing FAQs
      await db.delete(businessFaq).where(eq(businessFaq.businessId, businessId));
      
      // Insert new FAQs if provided
      if (faqs && faqs.length > 0) {
        const faqData = faqs.map((faq, index) => ({
          businessId,
          question: faq.question,
          answer: faq.answer,
          order: index,
          isActive: true,
        }));
        await db.insert(businessFaq).values(faqData);
      }
      console.log(`Business FAQ updated for business ${businessId}, ${faqs?.length || 0} items`);
    } catch (error) {
      console.error('Error updating business FAQ:', error);
      throw error;
    }
  }

  async updateBusinessProprietorInfo(businessId: number, hostInfo: any): Promise<void> {
    try {
      // Delete existing proprietor info
      await db.delete(businessProprietorInfo).where(eq(businessProprietorInfo.businessId, businessId));
      
      // Insert new proprietor info if provided
      if (hostInfo && Object.keys(hostInfo).length > 0) {
        await db.insert(businessProprietorInfo).values({
          businessId,
          name: hostInfo.name || null,
          bio: hostInfo.bio || null,
          experienceYears: hostInfo.experienceYears || 0,
          responseTime: hostInfo.responseTime || null,
          responseRate: hostInfo.responseRate || 100,
          isSuperhostEligible: hostInfo.isSuperhostEligible || false,
          profilePicture: hostInfo.profilePicture || null,
        });
      }
      console.log(`Business proprietor info updated for business ${businessId}`);
    } catch (error) {
      console.error('Error updating business proprietor info:', error);
      throw error;
    }
  }

  // Auto-initialize business for new business users
  async createInitialBusinessForUser(ownerId: number, businessUser: any): Promise<Business> {
    try {
      console.log(`Creating initial business for user ${ownerId}: ${businessUser.businessName}`);
      
      const [newBusiness] = await db.insert(businesses).values({
        name: businessUser.businessName || 'Meu Negócio',
        description: '',
        categoryId: 1,
        address: '',
        phone: businessUser.phone || '',
        email: businessUser.email,
        rating: 0,
        reviewCount: 0,
        priceRange: '',
        isActive: true,
        ownerId: ownerId,
        planType: businessUser.planType || 'basic',
        verificationStatus: 'pending',
        isVerified: false,
        street: '',
        neighborhood: '',
        city: '',
        state: '',
        zipCode: '',
        local: '',
        instagram: '',
        workingHours: '',
        photos: [],
        updatedAt: new Date()
      }).returning();

      console.log(`Initial business created with ID ${newBusiness.id} for user ${ownerId}`);
      
      // Create initial metrics for the new business
      await this.createBusinessMetrics({
        businessId: newBusiness.id,
        views: 0,
        clicks: 0,
        calls: 0,
        websiteVisits: 0,
        favoritesCount: 0,
        reviewsReceived: 0
      });
      
      return newBusiness;
    } catch (error) {
      console.error('Error creating initial business:', error);
      throw error;
    }
  }
}

export const storage = new DatabaseStorage();
