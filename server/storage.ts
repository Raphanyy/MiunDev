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
  type UserCategory,
  type InsertUserCategory,
} from "@shared/schema";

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
  getBusinessReviews(businessId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;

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
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private categories: Map<number, Category>;
  private subcategories: Map<number, Subcategory>;
  private businesses: Map<number, Business>;
  private favorites: Map<number, Favorite>;
  private reviews: Map<number, Review>;
  private userCategories: Map<number, UserCategory>;
  private currentUserId: number;
  private currentCategoryId: number;
  private currentSubcategoryId: number;
  private currentBusinessId: number;
  private currentFavoriteId: number;
  private currentReviewId: number;
  private currentUserCategoryId: number;

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.subcategories = new Map();
    this.businesses = new Map();
    this.favorites = new Map();
    this.reviews = new Map();
    this.userCategories = new Map();
    this.currentUserId = 1;
    this.currentCategoryId = 1;
    this.currentSubcategoryId = 1;
    this.currentBusinessId = 1;
    this.currentFavoriteId = 1;
    this.currentReviewId = 1;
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
}

export const storage = new MemStorage();
