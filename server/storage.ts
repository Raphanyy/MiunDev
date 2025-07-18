import {
  users,
  categories,
  businesses,
  favorites,
  reviews,
  type User,
  type Category,
  type Business,
  type Favorite,
  type Review,
  type InsertUser,
  type InsertCategory,
  type InsertBusiness,
  type InsertFavorite,
  type InsertReview,
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;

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
  getBusinessReviews(businessId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;

  // Stats
  getStats(): Promise<{
    totalBusinesses: number;
    totalUsers: number;
    averageRating: number;
    totalCities: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private categories: Map<number, Category>;
  private businesses: Map<number, Business>;
  private favorites: Map<number, Favorite>;
  private reviews: Map<number, Review>;
  private currentUserId: number;
  private currentCategoryId: number;
  private currentBusinessId: number;
  private currentFavoriteId: number;
  private currentReviewId: number;

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.businesses = new Map();
    this.favorites = new Map();
    this.reviews = new Map();
    this.currentUserId = 1;
    this.currentCategoryId = 1;
    this.currentBusinessId = 1;
    this.currentFavoriteId = 1;
    this.currentReviewId = 1;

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

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      ...insertUser,
      id: this.currentUserId++,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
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
}

export const storage = new MemStorage();
