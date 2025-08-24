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
import { calculateLocationScore, sortBusinessesByRelevance, filterBusinessesByLocation } from './lib/geo-utils';

// Advanced search types
export interface AdvancedSearchParams {
  query?: string;
  categories?: string[];
  subcategories?: string[];
  minRating?: number;
  minReviews?: number;
  priceRange?: string;
  openNow?: boolean;
  hasPhotos?: boolean;
  verified?: boolean;
  superhost?: boolean;
  amenities?: string[];
  sortBy?: string;
  sortOrder?: string;
  userId?: number;
  preferredOnly?: boolean;
  location?: {
    neighborhood?: string;
    city?: string;
    state?: string;
    latitude?: number;
    longitude?: number;
    radius?: number;
  };
  pagination?: {
    page: number;
    limit: number;
  };
}

export interface AdvancedSearchResult {
  businesses: (Business & { 
    categoryName?: string; 
    distance?: number; 
    proximityScore?: number; 
    isFavorited?: boolean;
  })[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface LocationSuggestion {
  id: string;
  name: string;
  type: 'neighborhood' | 'city' | 'state';
  fullAddress: string;
  businessCount?: number;
}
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

  // Business Cities
  getBusinessCities(): Promise<string[]>;

  // Business Users
  getBusinessUser(id: number): Promise<BusinessUser | undefined>;
  getBusinessUserByEmail(email: string): Promise<BusinessUser | undefined>;
  getBusinessUserByUsername(username: string): Promise<BusinessUser | undefined>;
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
  
  // Advanced search and filtering
  searchBusinessesAdvanced(params: AdvancedSearchParams): Promise<AdvancedSearchResult>;
  getLocationSuggestions(query: string): Promise<LocationSuggestion[]>;
  getCategory(id: number): Promise<Category | undefined>;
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

    // Inicializar dados demo de forma assíncrona
    this.seedData().catch(console.error);
  }

  private async seedData() {
    // Criar usuários de demonstração para facilitar login
    try {
      const bcrypt = await import('bcryptjs');

      // Usuários demo com senhas simples
      const demoUsers = [
        {
          username: "demo",
          email: "demo@miun.com",
          password: "demo123",
          fullName: "Usuário Demonstração",
          displayName: "Demo User"
        },
        {
          username: "teste",
          email: "teste@teste.com",
          password: "123456",
          fullName: "Usuário Teste",
          displayName: "Teste"
        },
        {
          username: "user",
          email: "user@miun.com",
          password: "123456",
          fullName: "Usuário Padrão",
          displayName: "User"
        }
      ];

      for (const userData of demoUsers) {
        const hashedPassword = await bcrypt.hash(userData.password, 12);
        const user: User = {
          id: this.currentUserId++,
          username: userData.username,
          displayName: userData.displayName,
          email: userData.email,
          password: hashedPassword,
          phone: null,
          bio: `Usuário de demonstração da plataforma Miun`,
          profilePicture: null,
          fullName: userData.fullName,
          location: "São Paulo, SP",
          createdAt: new Date(),
        };
        this.users.set(user.id, user);
        console.log(`✅ Usuário criado: ${userData.email} / ${userData.password}`);
      }

    } catch (error) {
      console.error('Erro ao criar usuários demo:', error);
    }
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

  async getBusinessCities(): Promise<string[]> {
    const businesses = Array.from(this.businesses.values());
    const cities = new Set(businesses.map(b => b.city).filter(Boolean));
    return Array.from(cities).sort();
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

  async getBusinessUserByUsername(username: string): Promise<BusinessUser | undefined> {
    return Array.from(this.businessUsers.values()).find(
      (user) => user.username === username
    );
  }

  async createBusinessUser(insertBusinessUser: InsertBusinessUser): Promise<BusinessUser> {
    const businessUser: BusinessUser = {
      id: this.currentBusinessUserId++,
      username: insertBusinessUser.username,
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
    // All seeding removed - platform starts completely clean
    // Categories and businesses will be created only through real user actions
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

  async getBusinessCities(): Promise<string[]> {
    const result = await db
      .select({ city: businesses.city })
      .from(businesses)
      .where(isNotNull(businesses.city));
    
    // Create a Set to store normalized cities and remove duplicates
    const citySet = new Set<string>();
    const cityMap = new Map<string, string>(); // normalized -> original
    
    result
      .map(row => row.city)
      .filter(Boolean)
      .forEach(city => {
        if (city) {
          const normalized = city.toLowerCase().trim();
          
          // If we haven't seen this normalized version before, or if current version has better capitalization
          if (!cityMap.has(normalized) || 
              (city.charAt(0) === city.charAt(0).toUpperCase() && cityMap.get(normalized)!.charAt(0) !== cityMap.get(normalized)!.charAt(0).toUpperCase())) {
            cityMap.set(normalized, city);
          }
        }
      });
    
    // Return unique cities with proper capitalization, sorted
    return Array.from(cityMap.values()).sort();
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

  async getBusinessUserByUsername(username: string): Promise<BusinessUser | undefined> {
    const result = await db.select().from(businessUsers).where(eq(businessUsers.username, username));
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
    // Check if username is being changed and if it's already taken
    if (data.username) {
      const existingUser = await this.getBusinessUserByUsername(data.username);
      if (existingUser && existingUser.id !== businessUserId) {
        throw new Error('Nome de usuário já está sendo usado');
      }
    }

    // Atualiza o business_users
    const updateData: any = {
      businessName: data.businessName,
      ownerName: data.ownerName,
      email: data.email,
      phone: data.phone,
      cnpj: data.cnpj || null
    };

    if (data.username) {
      updateData.username = data.username;
    }

    const result = await db.update(businessUsers)
      .set(updateData)
      .where(eq(businessUsers.id, businessUserId))
      .returning();
    
    // Atualiza também os dados na tabela businesses (sincronização importante!)
    const business = await this.getBusinessByOwnerId(businessUserId);
    if (business) {
      await db.update(businesses)
        .set({ 
          name: data.businessName,
          email: data.email,
          phone: data.phone, // Telefone sincronizado - crítico para ativação automática!
          updatedAt: new Date()
        })
        .where(eq(businesses.id, business.id));
      
      console.log(`[SYNC] Dados do negócio "${data.businessName}" sincronizados: telefone = ${data.phone}`);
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
        phone: data.phone || null, // Adicionar suporte a telefone na localização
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
        name: data.name || business.name,
        description: data.description,
        instagram: data.instagram || null,
        priceRange: data.priceRange || null,
        workingHours: data.workingHours || null,
        phone: data.phone || business.phone, // Adicionar suporte ao telefone nos detalhes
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
      console.log(`=== STORAGE: Updating policies for business ${businessId} ===`);
      console.log('Políticas recebidas no storage:', policies);
      console.log('Tipo:', typeof policies, 'É objeto:', typeof policies === 'object' && policies !== null);
      
      // Delete existing policies
      await db.delete(businessPolicies).where(eq(businessPolicies.businessId, businessId));
      console.log('✅ Políticas antigas removidas');
      
      // Insert new policies if provided and not empty
      if (policies && typeof policies === 'object' && Object.keys(policies).length > 0) {
        const hasValidPolicy = policies.agePolicy || policies.cancellationPolicy || policies.houseRules || policies.safetyPolicy;
        
        if (hasValidPolicy) {
          const policyData = {
            businessId,
            agePolicy: policies.agePolicy || null,
            cancellationPolicy: policies.cancellationPolicy || null,
            houseRules: policies.houseRules || null,
            safetyPolicy: policies.safetyPolicy || null,
          };
          
          console.log('Dados das políticas a serem inseridos:', policyData);
          await db.insert(businessPolicies).values(policyData);
          console.log('✅ Novas políticas inseridas');
        } else {
          console.log('⚠️ Nenhuma política válida encontrada, não inserindo dados vazios');
        }
      } else {
        console.log('⚠️ Políticas vazias ou inválidas, pulando inserção');
      }
      
      console.log(`✅ Business policies updated for business ${businessId}`);
    } catch (error) {
      console.error('❌ Error updating business policies:', error);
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

  async getBusinessPolicies(businessId: number): Promise<any> {
    const result = await db.select().from(businessPolicies)
      .where(eq(businessPolicies.businessId, businessId))
      .limit(1);
    return result[0] || {};
  }

  async getBusinessFaqs(businessId: number): Promise<any[]> {
    const result = await db.select().from(businessFaq)
      .where(eq(businessFaq.businessId, businessId))
      .orderBy(businessFaq.order);
    return result;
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
      console.log(`Creating empty business profile for new user ${ownerId} - all fields must be filled by user`);
      
      // Create completely empty business profile - NO pre-filled data
      const [newBusiness] = await db.insert(businesses).values({
        name: '', // Empty - user must fill
        description: '', // Empty - user must fill
        categoryId: null, // Empty - user must select
        address: '', // Empty - user must fill
        phone: '', // Empty - user must fill
        email: '', // Empty - user must fill
        rating: 0,
        reviewCount: 0,
        priceRange: '', // Empty - user must fill
        isActive: false, // Starts deactivated - will be activated when profile is complete
        ownerId: ownerId,
        planType: 'basic',
        verificationStatus: 'pending',
        isVerified: false,
        street: '', // Empty - user must fill
        neighborhood: '', // Empty - user must fill
        city: '', // Empty - user must fill
        state: '', // Empty - user must fill
        zipCode: '', // Empty - user must fill
        local: '', // Empty - optional
        instagram: '', // Empty - optional
        workingHours: '', // Empty - user must fill
        photos: [], // Empty - user must add photos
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

  // === SISTEMA DE COMPLETUDE E ATIVAÇÃO AUTOMÁTICA DE PERFIL ===
  
  /**
   * Verifica se um perfil de negócio está completo com base nos critérios obrigatórios
   * para estar visível na plataforma para os usuários
   */
  async checkBusinessProfileCompleteness(businessId: number): Promise<{
    isComplete: boolean;
    missingFields: string[];
    completionPercentage: number;
  }> {
    try {
      const business = await this.getBusiness(businessId);
      if (!business) {
        return { isComplete: false, missingFields: ['Negócio não encontrado'], completionPercentage: 0 };
      }

      const missingFields: string[] = [];
      let totalFields = 0;
      let completedFields = 0;

      // Campos obrigatórios básicos
      const requiredFields = [
        { field: 'name', label: 'Nome do negócio', value: business.name },
        { field: 'description', label: 'Descrição', value: business.description },
        { field: 'categoryId', label: 'Categoria principal', value: business.categoryId },
        { field: 'address', label: 'Endereço completo', value: business.address },
        { field: 'neighborhood', label: 'Bairro', value: business.neighborhood },
        { field: 'city', label: 'Cidade', value: business.city },
        { field: 'state', label: 'Estado', value: business.state },
        { field: 'phone', label: 'Telefone de contato', value: business.phone },
        { field: 'workingHours', label: 'Horário de funcionamento', value: business.workingHours }
      ];

      // Validar campos obrigatórios
      for (const field of requiredFields) {
        totalFields++;
        if (field.value && field.value.toString().trim() !== '') {
          completedFields++;
        } else {
          missingFields.push(field.label);
        }
      }

      // Validar fotos (pelo menos 1 foto obrigatória)
      totalFields++;
      if (business.photos && business.photos.length > 0 && business.photos[0].trim() !== '') {
        completedFields++;
      } else {
        missingFields.push('Pelo menos uma foto do negócio');
      }

      const completionPercentage = Math.round((completedFields / totalFields) * 100);
      const isComplete = missingFields.length === 0;

      console.log(`[PROFILE CHECK] Negócio ${business.name} (ID: ${businessId}): ${completionPercentage}% completo`);
      if (!isComplete) {
        console.log(`[PROFILE CHECK] Campos pendentes: ${missingFields.join(', ')}`);
      }

      return {
        isComplete,
        missingFields,
        completionPercentage
      };
    } catch (error) {
      console.error('Erro ao verificar completude do perfil:', error);
      return { isComplete: false, missingFields: ['Erro na verificação'], completionPercentage: 0 };
    }
  }

  /**
   * Atualiza automaticamente o status isActive do negócio baseado na completude do perfil
   * e disponibiliza/remove da plataforma conforme necessário
   */
  async updateBusinessVisibilityStatus(businessId: number): Promise<{
    success: boolean;
    isActive: boolean;
    wasActivated: boolean;
    wasDeactivated: boolean;
    message: string;
  }> {
    try {
      const business = await this.getBusiness(businessId);
      if (!business) {
        return { 
          success: false, 
          isActive: false, 
          wasActivated: false, 
          wasDeactivated: false, 
          message: 'Negócio não encontrado' 
        };
      }

      const profileCheck = await this.checkBusinessProfileCompleteness(businessId);
      const shouldBeActive = profileCheck.isComplete;
      const currentlyActive = business.isActive;

      // Determinar se houve mudança de status
      const wasActivated = !currentlyActive && shouldBeActive;
      const wasDeactivated = currentlyActive && !shouldBeActive;

      if (currentlyActive !== shouldBeActive) {
        // Atualizar status no banco de dados
        await db.update(businesses)
          .set({ 
            isActive: shouldBeActive,
            updatedAt: new Date()
          })
          .where(eq(businesses.id, businessId));

        let message = '';
        if (wasActivated) {
          message = `🎉 Parabéns! Seu negócio "${business.name}" agora está visível na plataforma para todos os usuários!`;
          console.log(`[AUTO ACTIVATION] Negócio "${business.name}" (ID: ${businessId}) foi ATIVADO automaticamente - perfil completo`);
        } else if (wasDeactivated) {
          message = `⚠️ Seu negócio "${business.name}" foi temporariamente removido da plataforma. Complete os dados pendentes: ${profileCheck.missingFields.join(', ')}`;
          console.log(`[AUTO DEACTIVATION] Negócio "${business.name}" (ID: ${businessId}) foi DESATIVADO automaticamente - perfil incompleto`);
        }

        return {
          success: true,
          isActive: shouldBeActive,
          wasActivated,
          wasDeactivated,
          message
        };
      } else {
        // Sem mudança de status
        return {
          success: true,
          isActive: currentlyActive,
          wasActivated: false,
          wasDeactivated: false,
          message: currentlyActive 
            ? `Seu negócio "${business.name}" está ativo e visível na plataforma`
            : `Seu negócio "${business.name}" ainda não está visível. Campos pendentes: ${profileCheck.missingFields.join(', ')}`
        };
      }
    } catch (error) {
      console.error('Erro ao atualizar status de visibilidade:', error);
      return { 
        success: false, 
        isActive: false, 
        wasActivated: false, 
        wasDeactivated: false, 
        message: 'Erro interno ao verificar status do perfil' 
      };
    }
  }

  /**
   * Função auxiliar que deve ser chamada após QUALQUER atualização do perfil do negócio
   * para verificar e atualizar automaticamente a visibilidade
   */
  async triggerBusinessProfileUpdate(businessId: number): Promise<{
    success: boolean;
    profileStatus: any;
    visibilityUpdate: any;
  }> {
    try {
      console.log(`[PROFILE UPDATE TRIGGER] Verificando perfil do negócio ID: ${businessId}`);
      
      // Verificar completude
      const profileStatus = await this.checkBusinessProfileCompleteness(businessId);
      
      // Atualizar visibilidade automaticamente
      const visibilityUpdate = await this.updateBusinessVisibilityStatus(businessId);
      
      // Log da ação realizada
      if (visibilityUpdate.wasActivated) {
        console.log(`✅ [AUTO PUBLISH] Negócio ID: ${businessId} foi publicado automaticamente na plataforma!`);
      } else if (visibilityUpdate.wasDeactivated) {
        console.log(`❌ [AUTO UNPUBLISH] Negócio ID: ${businessId} foi removido automaticamente da plataforma por dados incompletos`);
      }

      return {
        success: true,
        profileStatus,
        visibilityUpdate
      };
    } catch (error) {
      console.error('Erro no trigger de atualização do perfil:', error);
      return {
        success: false,
        profileStatus: null,
        visibilityUpdate: null
      };
    }
  }

  // Advanced search implementation
  async searchBusinessesAdvanced(params: AdvancedSearchParams): Promise<AdvancedSearchResult> {
    try {
      console.log('=== INICIANDO BUSCA AVANÇADA DE NEGÓCIOS ===');
      console.log('Parâmetros recebidos:', JSON.stringify(params, null, 2));

      let query = db.select({
        business: businesses,
        category: categories,
      })
      .from(businesses)
      .leftJoin(categories, eq(businesses.categoryId, categories.id))
      .where(eq(businesses.isActive, true));

      // Text search
      if (params.query && params.query.trim().length > 0) {
        const searchTerm = `%${params.query.toLowerCase()}%`;
        query = query.where(
          or(
            sql`LOWER(${businesses.name}) LIKE ${searchTerm}`,
            sql`LOWER(${businesses.description}) LIKE ${searchTerm}`,
            sql`LOWER(${businesses.address}) LIKE ${searchTerm}`,
            sql`LOWER(${categories.name}) LIKE ${searchTerm}`
          )
        );
      }

      // Category filtering - STRICT: only businesses in specified categories
      if (params.categories && params.categories.length > 0) {
        console.log(`Aplicando filtro RIGOROSO de categoria: ${params.categories.join(', ')}`);
        const categoryIds = [];
        for (const categorySlug of params.categories) {
          const category = await this.getCategoryBySlug(categorySlug);
          if (category) {
            categoryIds.push(category.id);
            console.log(`Categoria encontrada: ${category.name} (ID: ${category.id})`);
          } else {
            console.log(`Categoria não encontrada: ${categorySlug}`);
          }
        }
        if (categoryIds.length > 0) {
          query = query.where(sql`${businesses.categoryId} IN (${categoryIds.join(',')})`);
          console.log(`Filtrando por category IDs: [${categoryIds.join(', ')}]`);
        } else {
          // Se nenhuma categoria válida foi encontrada, retornar resultados vazios
          console.log(`Nenhuma categoria válida encontrada - retornando busca vazia`);
          return {
            businesses: [],
            total: 0,
            page: params.pagination?.page || 1,
            limit: params.pagination?.limit || 20,
            hasMore: false
          };
        }
      }

      // Rating filtering
      if (params.minRating && params.minRating > 0) {
        query = query.where(sql`CAST(${businesses.rating} AS DECIMAL) >= ${params.minRating}`);
      }

      // Review count filtering
      if (params.minReviews && params.minReviews > 0) {
        query = query.where(sql`${businesses.reviewCount} >= ${params.minReviews}`);
      }

      // Price range filtering
      if (params.priceRange) {
        query = query.where(eq(businesses.priceRange, params.priceRange));
      }

      // Photo filtering
      if (params.hasPhotos) {
        query = query.where(sql`${businesses.photos} IS NOT NULL AND array_length(${businesses.photos}, 1) > 0`);
      }

      // Verification filtering
      if (params.verified) {
        query = query.where(eq(businesses.isVerified, true));
      }

      // Superhost filtering
      if (params.superhost) {
        query = query.where(eq(businesses.isSuperhostEligible, true));
      }

      // Execute query
      const results = await query;
      console.log(`Encontrados ${results.length} negócios na busca base`);
      
      // Apply amenities filtering (post-query since amenities are in separate table)
      let filteredBusinesses = results.map(r => ({
        ...r.business,
        categoryName: r.category?.name || null,
      }));

      if (params.amenities && params.amenities.length > 0) {
        console.log(`Aplicando filtro RIGOROSO de amenidades: ${params.amenities.join(', ')}`);
        const businessesWithAmenities = [];
        
        for (const business of filteredBusinesses) {
          // Get business amenities
          const businessAmenitiesResult = await db.select()
            .from(businessAmenities)
            .where(eq(businessAmenities.businessId, business.id));
          
          const businessAmenityNames = businessAmenitiesResult.map(a => a.name.toLowerCase());
          console.log(`Negócio ${business.name} tem amenidades: [${businessAmenityNames.join(', ')}]`);
          
          // INTELLIGENT matching: business must have ALL requested amenities with smart mapping
          const hasAllAmenities = params.amenities.every(requestedAmenity => {
            const normalizedRequested = this.normalizeAmenity(requestedAmenity);
            
            const found = businessAmenityNames.some(businessAmenity => {
              const normalizedBusiness = this.normalizeAmenity(businessAmenity);
              
              // Multiple matching strategies
              const exactMatch = normalizedBusiness === normalizedRequested;
              const containsMatch = normalizedBusiness.includes(normalizedRequested) || normalizedRequested.includes(normalizedBusiness);
              const synonymMatch = this.areAmenitiesSynonyms(normalizedRequested, normalizedBusiness);
              
              const match = exactMatch || containsMatch || synonymMatch;
              
              if (match) {
                console.log(`✅ Match encontrado: "${requestedAmenity}" ↔ "${businessAmenity}" (${exactMatch ? 'exato' : containsMatch ? 'contém' : 'sinônimo'})`);
              }
              return match;
            });
            
            if (!found) {
              console.log(`❌ Amenidade "${requestedAmenity}" NÃO encontrada no negócio ${business.name}`);
              console.log(`   Normalizada: "${normalizedRequested}"`);
              console.log(`   Amenidades do negócio: [${businessAmenityNames.map(a => this.normalizeAmenity(a)).join(', ')}]`);
            }
            return found;
          });
          
          if (hasAllAmenities) {
            businessesWithAmenities.push(business);
            console.log(`✅ Negócio ${business.name} atende a TODAS as amenidades solicitadas`);
          } else {
            console.log(`❌ Negócio ${business.name} NÃO atende a todas as amenidades solicitadas`);
          }
        }
        
        filteredBusinesses = businessesWithAmenities;
        console.log(`Após filtro RIGOROSO de amenidades: ${filteredBusinesses.length} negócios`);
      }

      // Geographic filtering will be applied after amenities filtering

      if (params.location && (params.location.latitude || params.location.city)) {
        const userLoc = {
          lat: params.location.latitude || 0,
          lng: params.location.longitude || 0,
          neighborhood: params.location.neighborhood,
          city: params.location.city,
          state: params.location.state,
        };

        const radiusKm = params.location.radius || 10;
        const strictMode = params.strictLocation || false;

        // Use precise geographic filtering
        const businessesWithLocation = sortBusinessesByRelevance(
          filteredBusinesses,
          userLoc,
          radiusKm
        );

        // Filter by location relevance if in strict mode
        if (strictMode) {
          filteredBusinesses = businessesWithLocation.filter(business => 
            business.locationScore.withinRadius || 
            business.locationScore.matchType === 'neighborhood' ||
            business.locationScore.relevanceScore >= 70
          ).map(business => ({
            ...business,
            proximityScore: business.locationScore.relevanceScore,
            distance: business.locationScore.distance < Infinity ? business.locationScore.distance : null,
          }));
        } else {
          // Include businesses with minimum relevance score
          filteredBusinesses = businessesWithLocation.filter(business => 
            business.locationScore.relevanceScore >= 30
          ).map(business => ({
            ...business,
            proximityScore: business.locationScore.relevanceScore,
            distance: business.locationScore.distance < Infinity ? business.locationScore.distance : null,
          }));
        }

        console.log(`Após filtragem geográfica: ${filteredBusinesses.length} negócios`);
        filteredBusinesses.forEach(business => {
          console.log(`- ${business.name}: Score ${business.proximityScore || 'N/A'}, Distância ${business.distance || 'N/A'}km`);
        });
      }

      // Location-based proximity scoring
      let businessesWithScore = filteredBusinesses.map(business => {
        let proximityScore = 0;
        let distance = null;

        if (params.location) {
          // Location matching logic
          if (params.location.neighborhood && business.neighborhood) {
            if (business.neighborhood.toLowerCase().includes(params.location.neighborhood.toLowerCase()) ||
                params.location.neighborhood.toLowerCase().includes(business.neighborhood.toLowerCase())) {
              proximityScore = 100; // Perfect neighborhood match
            }
          }
          
          if (proximityScore === 0 && params.location.city && business.city) {
            if (business.city.toLowerCase().includes(params.location.city.toLowerCase()) ||
                params.location.city.toLowerCase().includes(business.city.toLowerCase())) {
              proximityScore = 50; // City match
            }
          }
          
          if (proximityScore === 0 && params.location.state && business.state) {
            if (business.state.toLowerCase().includes(params.location.state.toLowerCase()) ||
                params.location.state.toLowerCase().includes(business.state.toLowerCase())) {
              proximityScore = 25; // State match
            }
          }

          // GPS distance calculation (if coordinates available)
          if (params.location.latitude && params.location.longitude && 
              business.latitude && business.longitude) {
            const lat1 = params.location.latitude;
            const lng1 = params.location.longitude;
            const lat2 = parseFloat(business.latitude.toString());
            const lng2 = parseFloat(business.longitude.toString());
            
            distance = this.calculateDistance(lat1, lng1, lat2, lng2);
            
            if (distance <= (params.location.radius || 10)) {
              proximityScore = Math.max(proximityScore, 100 - (distance * 5)); // Closer = higher score
            } else {
              proximityScore = 0; // Outside radius
            }
          }
        }

        return {
          ...business,
          proximityScore,
          distance,
          isFavorited: false, // Will be populated if userId provided
        };
      });

      // Filter by location proximity if location provided and in strict mode
      if (params.location && params.strictLocation) {
        businessesWithScore = businessesWithScore.filter(b => b.proximityScore > 0);
        console.log(`Modo estrito ativado: ${businessesWithScore.length} negócios após filtro de proximidade`);
      } else if (params.location) {
        // In non-strict mode, show all businesses but prioritize those with higher proximity scores
        console.log(`Modo flexível: mantendo todos os ${businessesWithScore.length} negócios, priorizando por proximidade`);
      }

      // Add favorite status if user provided
      if (params.userId) {
        const userFavorites = await this.getUserFavorites(params.userId);
        const favoriteIds = new Set(userFavorites.map(f => f.id));
        
        businessesWithScore = businessesWithScore.map(business => ({
          ...business,
          isFavorited: favoriteIds.has(business.id)
        }));
      }

      // Sorting
      const sortBy = params.sortBy || 'distance';
      const sortOrder = params.sortOrder || 'asc';
      
      businessesWithScore.sort((a, b) => {
        let comparison = 0;
        
        switch (sortBy) {
          case 'distance':
            comparison = (b.proximityScore || 0) - (a.proximityScore || 0);
            break;
          case 'rating':
            comparison = parseFloat(b.rating) - parseFloat(a.rating);
            break;
          case 'reviews':
            comparison = (b.reviewCount || 0) - (a.reviewCount || 0);
            break;
          case 'newest':
            comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            break;
          case 'popular':
            // Combine rating and review count for popularity
            const aPopularity = parseFloat(a.rating) * (a.reviewCount || 1);
            const bPopularity = parseFloat(b.rating) * (b.reviewCount || 1);
            comparison = bPopularity - aPopularity;
            break;
        }
        
        return sortOrder === 'desc' ? comparison : -comparison;
      });

      // Pagination
      const page = params.pagination?.page || 1;
      const limit = params.pagination?.limit || 20;
      const offset = (page - 1) * limit;
      
      const total = businessesWithScore.length;
      const paginatedBusinesses = businessesWithScore.slice(offset, offset + limit);
      
      console.log(`Retornando ${paginatedBusinesses.length} de ${total} resultados (página ${page})`);
      console.log('=== BUSCA AVANÇADA FINALIZADA ===');

      return {
        businesses: paginatedBusinesses,
        total,
        page,
        limit,
        hasMore: offset + limit < total
      };
    } catch (error) {
      console.error('Erro na busca avançada:', error);
      throw error;
    }
  }

  // Normalize amenity names for better matching
  private normalizeAmenity(amenity: string): string {
    return amenity
      .toLowerCase()
      .trim()
      .replace(/[àáâãäå]/g, 'a')
      .replace(/[èéêë]/g, 'e')
      .replace(/[ìíîï]/g, 'i')
      .replace(/[òóôõö]/g, 'o')
      .replace(/[ùúûü]/g, 'u')
      .replace(/[ç]/g, 'c')
      .replace(/[ñ]/g, 'n')
      .replace(/[\s\-_\.]/g, '')
      .replace(/[^\w]/g, '');
  }

  // Check if two amenities are synonyms
  private areAmenitiesSynonyms(amenity1: string, amenity2: string): boolean {
    const synonymMap: Record<string, string[]> = {
      // Cartão de crédito variations
      'cartaodecredito': ['aceitacartao', 'cartao', 'credito', 'aceitacredito'],
      'aceitacartao': ['cartaodecredito', 'cartao', 'credito', 'aceitacredito'],
      
      // Wi-Fi variations
      'wifigratuito': ['wifi', 'wifilivre', 'internetgratuita', 'internet'],
      'wifi': ['wifigratuito', 'wifilivre', 'internetgratuita', 'internet'],
      
      // Pet friendly variations
      'petfriendly': ['aceitaanimais', 'animaisdemestimacao', 'pets', 'aceitapet', 'pet', 'animal'],
      'aceitaanimais': ['petfriendly', 'animaisdemestimacao', 'pets', 'aceitapet'],
      
      // Accessibility variations
      'acessibilidade': ['acessivel', 'cadeirante', 'rampa', 'acessoadaptado'],
      'acessivel': ['acessibilidade', 'cadeirante', 'rampa', 'acessoadaptado'],
      
      // Parking variations
      'estacionamento': ['vaga', 'parking', 'estacionar', 'garagem'],
      'vaga': ['estacionamento', 'parking', 'estacionar', 'garagem'],
      
      // Air conditioning variations
      'arcondicionado': ['climatizado', 'refrigerado', 'ac', 'clima'],
      'climatizado': ['arcondicionado', 'refrigerado', 'ac', 'clima'],
      'ambienteclimatizado': ['climatizado', 'arcondicionado', 'refrigerado'],
      
      // Delivery variations
      'delivery': ['entrega', 'tele', 'delivey', 'entregadomicilio'],
      'entrega': ['delivery', 'tele', 'delivey', 'entregadomicilio'],
      
      // TV variations
      'tv': ['televisao', 'televisor', 'tela', 'monitor'],
      'televisao': ['tv', 'televisor', 'tela', 'monitor'],
      
      // Service variations
      'servicodemesa': ['garcom', 'atendimento', 'servico', 'mesa'],
      'garcom': ['servicodemesa', 'atendimento', 'servico', 'mesa'],
      
      // Smoking area variations
      'areafumante': ['fumante', 'cigarro', 'fumar', 'tabaco'],
      'fumante': ['areafumante', 'cigarro', 'fumar', 'tabaco'],
      
      // Music variations
      'musicaaovivo': ['musica', 'show', 'aovivo', 'apresentacao'],
      'musica': ['musicaaovivo', 'show', 'aovivo', 'apresentacao'],
      
      // External area variations
      'areaexterna': ['externa', 'terraco', 'jardim', 'quintal'],
      'externa': ['areaexterna', 'terraco', 'jardim', 'quintal'],
      
      // VIP area variations
      'areavip': ['vip', 'premium', 'exclusiva'],
      'vip': ['areavip', 'premium', 'exclusiva'],
      
      // Bathroom variations
      'banheiro': ['toalete', 'sanitario', 'wc'],
      'toalete': ['banheiro', 'sanitario', 'wc'],
      
      // Playground variations
      'playground': ['brinquedos', 'parquinho', 'kids', 'criancas'],
      'brinquedos': ['playground', 'parquinho', 'kids', 'criancas'],
    };

    // Check if amenity1 maps to amenity2 as synonym
    const synonyms1 = synonymMap[amenity1] || [];
    const synonyms2 = synonymMap[amenity2] || [];
    
    return synonyms1.includes(amenity2) || synonyms2.includes(amenity1);
  }

  async getLocationSuggestions(query: string): Promise<LocationSuggestion[]> {
    try {
      const searchTerm = `%${query.toLowerCase()}%`;
      
      // Get unique neighborhoods, cities, and states from businesses
      const neighborhoodResults = await db.select({
        neighborhood: businesses.neighborhood,
        city: businesses.city,
        state: businesses.state,
        count: sql`COUNT(*)`.as('count')
      })
      .from(businesses)
      .where(
        and(
          eq(businesses.isActive, true),
          sql`LOWER(${businesses.neighborhood}) LIKE ${searchTerm}`
        )
      )
      .groupBy(businesses.neighborhood, businesses.city, businesses.state)
      .limit(5);

      const cityResults = await db.select({
        city: businesses.city,
        state: businesses.state,
        count: sql`COUNT(*)`.as('count')
      })
      .from(businesses)
      .where(
        and(
          eq(businesses.isActive, true),
          sql`LOWER(${businesses.city}) LIKE ${searchTerm}`
        )
      )
      .groupBy(businesses.city, businesses.state)
      .limit(5);

      const stateResults = await db.select({
        state: businesses.state,
        count: sql`COUNT(*)`.as('count')
      })
      .from(businesses)
      .where(
        and(
          eq(businesses.isActive, true),
          sql`LOWER(${businesses.state}) LIKE ${searchTerm}`
        )
      )
      .groupBy(businesses.state)
      .limit(3);

      const suggestions: LocationSuggestion[] = [];

      // Process neighborhoods
      neighborhoodResults.forEach((row, index) => {
        if (row.neighborhood) {
          suggestions.push({
            id: `neighborhood-${index}`,
            name: row.neighborhood,
            type: 'neighborhood',
            fullAddress: `${row.neighborhood}, ${row.city}, ${row.state}`,
            businessCount: parseInt(row.count as string)
          });
        }
      });

      // Process cities
      cityResults.forEach((row, index) => {
        if (row.city) {
          suggestions.push({
            id: `city-${index}`,
            name: row.city,
            type: 'city',
            fullAddress: `${row.city}, ${row.state}`,
            businessCount: parseInt(row.count as string)
          });
        }
      });

      // Process states
      stateResults.forEach((row, index) => {
        if (row.state) {
          suggestions.push({
            id: `state-${index}`,
            name: row.state,
            type: 'state',
            fullAddress: row.state,
            businessCount: parseInt(row.count as string)
          });
        }
      });

      return suggestions.slice(0, 10); // Limit to 10 suggestions
    } catch (error) {
      console.error('Erro ao obter sugestões de localização:', error);
      return [];
    }
  }

  async getCategory(id: number): Promise<Category | undefined> {
    const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
    return result[0];
  }

  // Helper method to calculate distance between coordinates
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLng = this.toRadians(lng2 - lng1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return distance;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

// Temporariamente usando MemStorage porque o endpoint Neon está desabilitado
// Para reativar o banco PostgreSQL, troque de volta para: new DatabaseStorage()
export const storage = new MemStorage();
