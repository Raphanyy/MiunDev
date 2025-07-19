import {
  users,
  categories,
  subcategories,
  businesses,
  favorites,
  reviews,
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
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserProfile(userId: number, profileData: Partial<User>): Promise<User>;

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

// MemStorage removido - usando apenas DatabaseStorage

import { db } from "./db";
import { eq, and } from "drizzle-orm";

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Gerar username baseado no firstName + parte do email
    const emailPrefix = insertUser.email.split('@')[0];
    const username = `${insertUser.firstName.toLowerCase()}_${emailPrefix}`.replace(/[^a-z0-9_]/g, '');
    
    const [user] = await db
      .insert(users)
      .values({
        firstName: insertUser.firstName,
        lastName: insertUser.lastName,
        email: insertUser.email,
        password: insertUser.password,
        username: username,
        profileCompleted: false,
      })
      .returning();
    return user;
  }

  async updateUserProfile(userId: number, profileData: Partial<User>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        ...profileData,
        profileCompleted: true,
      })
      .where(eq(users.id, userId))
      .returning();
    
    if (!updatedUser) {
      throw new Error("Usuário não encontrado");
    }
    
    return updatedUser;
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(insertCategory)
      .returning();
    return category;
  }

  // Subcategories
  async getSubcategories(): Promise<Subcategory[]> {
    return await db.select().from(subcategories);
  }

  async getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
    return await db.select().from(subcategories).where(eq(subcategories.categoryId, categoryId));
  }

  async getSubcategoryBySlug(slug: string): Promise<Subcategory | undefined> {
    const [subcategory] = await db.select().from(subcategories).where(eq(subcategories.slug, slug));
    return subcategory;
  }

  async createSubcategory(insertSubcategory: InsertSubcategory): Promise<Subcategory> {
    const [subcategory] = await db
      .insert(subcategories)
      .values(insertSubcategory)
      .returning();
    return subcategory;
  }

  // Businesses
  async getBusinesses(): Promise<Business[]> {
    return await db.select().from(businesses);
  }

  async getBusiness(id: number): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id));
    return business;
  }

  async getFeaturedBusinesses(): Promise<Business[]> {
    return await db.select().from(businesses).limit(6);
  }

  async searchBusinesses(query: string, categoryId?: number): Promise<Business[]> {
    if (categoryId) {
      return await db.select().from(businesses).where(eq(businesses.categoryId, categoryId));
    }
    
    // For now, just return all businesses. In production, you'd implement proper search
    return await db.select().from(businesses);
  }

  async createBusiness(insertBusiness: InsertBusiness): Promise<Business> {
    const [business] = await db
      .insert(businesses)
      .values(insertBusiness)
      .returning();
    return business;
  }

  // Favorites
  async getUserFavorites(userId: number): Promise<Business[]> {
    const result = await db
      .select({
        business: businesses,
      })
      .from(favorites)
      .innerJoin(businesses, eq(favorites.businessId, businesses.id))
      .where(eq(favorites.userId, userId));
    
    return result.map(r => r.business);
  }

  async addFavorite(insertFavorite: InsertFavorite): Promise<Favorite> {
    const [favorite] = await db
      .insert(favorites)
      .values(insertFavorite)
      .returning();
    return favorite;
  }

  async removeFavorite(userId: number, businessId: number): Promise<void> {
    await db
      .delete(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.businessId, businessId)));
  }

  async isFavorited(userId: number, businessId: number): Promise<boolean> {
    const [favorite] = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.businessId, businessId)))
      .limit(1);
    
    return !!favorite;
  }

  // Reviews
  async getBusinessReviews(businessId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.businessId, businessId));
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db
      .insert(reviews)
      .values(insertReview)
      .returning();
    return review;
  }

  // Stats
  async getStats(): Promise<{
    totalBusinesses: number;
    totalUsers: number;
    averageRating: number;
    totalCities: number;
  }> {
    const allBusinesses = await db.select().from(businesses);
    const allUsers = await db.select().from(users);
    
    const totalBusinesses = allBusinesses.length;
    const totalUsers = allUsers.length;
    const averageRating = totalBusinesses > 0 
      ? allBusinesses.reduce((sum, b) => sum + Number(b.rating || 0), 0) / totalBusinesses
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

export const storage = new DatabaseStorage();
