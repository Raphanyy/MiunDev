import { pgTable, text, serial, integer, boolean, decimal, timestamp, jsonb, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name"),
  displayName: text("display_name"),
  phone: text("phone"),
  bio: text("bio"),
  profilePicture: text("profile_picture"),
  location: text("location"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").notNull(),
  description: text("description"),
  businessCount: integer("business_count").default(0),
});

export const subcategories = pgTable("subcategories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  categoryId: integer("category_id").references(() => categories.id),
  description: text("description"),
  includes: text("includes"), // O que inclui
});

// Business owners/managers table
export const businessUsers = pgTable("business_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  businessName: text("business_name").notNull(),
  ownerName: text("owner_name").notNull(),
  phone: text("phone").notNull(),
  cnpj: text("cnpj"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const businesses = pgTable("businesses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  categoryId: integer("category_id").references(() => categories.id),
  address: text("address").notNull(),
  local: text("local"), // Local específico (shopping, edifício, etc.)
  street: text("street"), // Rua e número
  neighborhood: text("neighborhood"), // Bairro
  city: text("city"), // Cidade
  state: text("state"), // Estado
  zipCode: text("zip_code"), // CEP
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  phone: text("phone"),
  website: text("website"),
  email: text("email"),
  instagram: text("instagram"), // Instagram handle
  workingHours: text("working_hours"), // e.g., "Seg-Sex: 8h-18h"
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  priceRange: text("price_range"), // e.g., "R$ 15-50"
  imageUrl: text("image_url"),
  photos: text("photos").array(), // Array of photo URLs
  
  // New fields for extended business details
  amenities: text("amenities").array(), // Array of amenity IDs or names
  policies: jsonb("policies"), // Store policies as JSON
  faqs: jsonb("faqs"), // Store FAQs as JSON
  hostInfo: jsonb("host_info"), // Store host/owner information
  locationDetails: text("location_details"), // Additional location description
  experienceYears: integer("experience_years").default(0), // Years in business
  isSuperhostEligible: boolean("is_superhost_eligible").default(false),
  superhostSince: timestamp("superhost_since"),
  responseTime: text("response_time"), // e.g., "dentro de 1 hora"
  responseRate: integer("response_rate").default(100), // Percentage
  
  isActive: boolean("is_active").default(true),
  ownerId: integer("owner_id").references(() => businessUsers.id),
  planType: text("plan_type").default("basic"), // basic, premium, enterprise
  planExpiresAt: timestamp("plan_expires_at"),
  verificationStatus: text("verification_status").default("pending"), // pending, verified, rejected
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Business Categories - Many to Many relationship
export const businessCategories = pgTable("business_categories", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id),
  categoryId: integer("category_id").references(() => categories.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Business analytics/metrics table
export const businessMetrics = pgTable("business_metrics", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id),
  date: timestamp("date").defaultNow(),
  views: integer("views").default(0),
  clicks: integer("clicks").default(0),
  calls: integer("calls").default(0),
  websiteVisits: integer("website_visits").default(0),
  favoritesCount: integer("favorites_count").default(0),
  reviewsReceived: integer("reviews_received").default(0),
});

export const favorites = pgTable("favorites", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  businessId: integer("business_id").references(() => businesses.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// User Categories relationship table (many-to-many)
export const userCategories = pgTable("user_categories", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  categoryId: integer("category_id").references(() => categories.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// New table for business amenities
export const businessAmenities = pgTable("business_amenities", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id),
  name: text("name").notNull(),
  category: text("category").notNull(), // e.g., "Conectividade", "Transporte"
  icon: text("icon").notNull(), // Lucide icon name
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Business Policies table
export const businessPolicies = pgTable("business_policies", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id),
  agePolicy: text("age_policy"),
  cancellationPolicy: text("cancellation_policy"),
  houseRules: text("house_rules"),
  safetyPolicy: text("safety_policy"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Business FAQ table
export const businessFaq = pgTable("business_faq", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Business Proprietor Info table
export const businessProprietorInfo = pgTable("business_proprietor_info", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").references(() => businesses.id),
  name: text("name"),
  bio: text("bio"),
  experienceYears: integer("experience_years").default(0),
  responseTime: text("response_time"), // e.g., "1 hora"
  responseRate: integer("response_rate").default(100), // percentage
  isSuperhostEligible: boolean("is_superhost_eligible").default(false),
  profilePicture: text("profile_picture"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  businessId: integer("business_id").references(() => businesses.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  // Unique constraint para um usuário por negócio
  userBusinessUnique: unique().on(table.userId, table.businessId),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export const createReviewSchema = z.object({
  businessId: z.number().int().positive("ID do negócio é obrigatório"),
  rating: z.number().int().min(1, "Avaliação deve ser de pelo menos 1 estrela").max(5, "Avaliação deve ser de no máximo 5 estrelas"),
  comment: z.string().max(500, "Comentário deve ter no máximo 500 caracteres").optional(),
});

// Auth schemas
export const registerSchema = z.object({
  username: z.string().min(3, "Nome de usuário deve ter pelo menos 3 caracteres"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

// Business auth schemas
export const businessRegisterSchema = z.object({
  username: z.string().min(3, "Nome de usuário deve ter pelo menos 3 caracteres").max(30, "Nome de usuário deve ter no máximo 30 caracteres").regex(/^[a-zA-Z0-9_-]+$/, "Nome de usuário pode conter apenas letras, números, _ e -"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  businessName: z.string().min(2, "Nome do negócio deve ter pelo menos 2 caracteres"),
  ownerName: z.string().min(2, "Nome do proprietário deve ter pelo menos 2 caracteres"),
  phone: z.string().min(10, "Telefone deve ter pelo menos 10 dígitos"),
  cnpj: z.string().optional(),
});

export const businessLoginSchema = z.object({
  username: z.string().min(1, "Nome de usuário é obrigatório"),
  password: z.string().min(1, "Senha é obrigatória"),
});

// Profile schemas
export const updateProfileSchema = z.object({
  fullName: z.string().optional(),
  displayName: z.string().optional(),
  email: z.string().email("E-mail inválido").optional(),
  phone: z.string().optional(),
  bio: z.string().max(500, "Bio deve ter no máximo 500 caracteres").optional(),
  profilePicture: z.string().optional(),
  location: z.string().optional(),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Senha atual é obrigatória"),
  newPassword: z.string().min(6, "Nova senha deve ter pelo menos 6 caracteres"),
  confirmPassword: z.string().min(1, "Confirmação de senha é obrigatória"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Senhas não coincidem",
  path: ["confirmPassword"],
});

// User categories preference schema
export const updateUserCategoriesSchema = z.object({
  categoryIds: z.array(z.number()).min(0, "Lista de categorias deve ser válida"),
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

export const insertBusinessSchema = createInsertSchema(businesses).omit({
  id: true,
  createdAt: true,
});

export const insertFavoriteSchema = createInsertSchema(favorites).omit({
  id: true,
  createdAt: true,
});

export const insertSubcategorySchema = createInsertSchema(subcategories).omit({
  id: true,
});

export const insertBusinessUserSchema = createInsertSchema(businessUsers).omit({
  id: true,
  createdAt: true,
});

export const insertBusinessMetricsSchema = createInsertSchema(businessMetrics).omit({
  id: true,
  date: true,
});

export const insertBusinessCategorySchema = createInsertSchema(businessCategories).omit({
  id: true,
  createdAt: true,
});

// Business profile update schemas
export const updateBusinessInfoSchema = z.object({
  username: z.string().min(3, "Nome de usuário deve ter pelo menos 3 caracteres").max(30, "Nome de usuário deve ter no máximo 30 caracteres").regex(/^[a-zA-Z0-9_-]+$/, "Nome de usuário pode conter apenas letras, números, _ e -").optional(),
  businessName: z.string().min(2, "Nome do negócio deve ter pelo menos 2 caracteres"),
  ownerName: z.string().min(2, "Nome do proprietário deve ter pelo menos 2 caracteres"),
  email: z.string().email("E-mail inválido"),
  phone: z.string().min(10, "Telefone deve ter pelo menos 10 dígitos"),
  cnpj: z.string().optional(),
});

export const updateBusinessCategoriesSchema = z.object({
  categoryIds: z.array(z.number()).min(1, "Selecione pelo menos uma categoria"),
});

export const updateBusinessLocationSchema = z.object({
  address: z.string().min(5, "Endereço completo deve ter pelo menos 5 caracteres"),
  local: z.string().optional(),
  neighborhood: z.string().min(2, "Bairro deve ter pelo menos 2 caracteres").optional(),
  city: z.string().min(2, "Cidade deve ter pelo menos 2 caracteres").optional(),
  state: z.string().min(2, "Estado deve ter pelo menos 2 caracteres").optional(),
  zipCode: z.string().min(8, "CEP deve ter pelo menos 8 caracteres").optional(),
});

export const updateBusinessDetailsSchema = z.object({
  name: z.string().min(2, "Nome do negócio deve ter pelo menos 2 caracteres").optional(),
  description: z.string().min(10, "Descrição deve ter pelo menos 10 caracteres"),
  instagram: z.string().optional(),
  priceRange: z.string().optional(),
  workingHours: z.string().optional(),
  phone: z.string().optional(),
});

export const businessPhotoUploadSchema = z.object({
  photos: z.array(z.string()).max(6, "Máximo de 6 fotos permitidas"),
});

// Extended schemas for business dashboard
export const updateBusinessExtendedDetailsSchema = z.object({
  amenities: z.array(z.string()).optional(),
  policies: z.object({
    agePolicy: z.string().optional(),
    cancellationPolicy: z.string().optional(),
    houseRules: z.string().optional(),
    safetyPolicy: z.string().optional(),
  }).optional(),
  faqs: z.array(z.object({
    question: z.string(),
    answer: z.string(),
  })).optional(),
  hostInfo: z.object({
    name: z.string().optional(),
    bio: z.string().optional(),
    experienceYears: z.number().optional(),
    responseTime: z.string().optional(),
    responseRate: z.number().optional(),
    isSuperhostEligible: z.boolean().optional(),
  }).optional(),
  locationDetails: z.string().optional(),
});

export const insertBusinessAmenitySchema = createInsertSchema(businessAmenities).omit({
  id: true,
  isActive: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type BusinessAmenity = typeof businessAmenities.$inferSelect;
export type InsertBusinessAmenity = z.infer<typeof insertBusinessAmenitySchema>;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type Subcategory = typeof subcategories.$inferSelect;
export type InsertSubcategory = z.infer<typeof insertSubcategorySchema>;

export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;

export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

// Auth types
export type RegisterData = z.infer<typeof registerSchema>;
export type LoginData = z.infer<typeof loginSchema>;
export type BusinessRegisterData = z.infer<typeof businessRegisterSchema>;
export type BusinessLoginData = z.infer<typeof businessLoginSchema>;

// Profile types
export type UpdateProfileData = z.infer<typeof updateProfileSchema>;
export type UpdatePasswordData = z.infer<typeof updatePasswordSchema>;

// User categories types
export type UpdateUserCategoriesData = z.infer<typeof updateUserCategoriesSchema>;
export type UserCategory = typeof userCategories.$inferSelect;
export type InsertUserCategory = typeof userCategories.$inferInsert;

// Business types
export type BusinessUser = typeof businessUsers.$inferSelect;
export type InsertBusinessUser = z.infer<typeof insertBusinessUserSchema>;

export type BusinessMetrics = typeof businessMetrics.$inferSelect;
export type InsertBusinessMetrics = z.infer<typeof insertBusinessMetricsSchema>;

export type BusinessCategory = typeof businessCategories.$inferSelect;
export type InsertBusinessCategory = z.infer<typeof insertBusinessCategorySchema>;

// Business profile update types
export type UpdateBusinessInfoData = z.infer<typeof updateBusinessInfoSchema>;
export type UpdateBusinessCategoriesData = z.infer<typeof updateBusinessCategoriesSchema>;
export type UpdateBusinessLocationData = z.infer<typeof updateBusinessLocationSchema>;
export type UpdateBusinessDetailsData = z.infer<typeof updateBusinessDetailsSchema>;
export type BusinessPhotoUploadData = z.infer<typeof businessPhotoUploadSchema>;

export type InsertReview = typeof reviews.$inferInsert;
export type Review = typeof reviews.$inferSelect;

// Enhanced review type with user information
export type ReviewWithUser = Review & {
  userName?: string;
  userBio?: string;
  userProfilePicture?: string;
};
