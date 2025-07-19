import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  UtensilsCrossed,
  Gamepad2,
  ShoppingCart,
  Bed,
  Heart,
  Wrench,
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { SearchBar } from '@/components/search-bar';
import { CategoryCard } from '@/components/category-card';
import { BusinessCard } from '@/components/business-card';
import { useGeolocation } from '@/hooks/use-geolocation';
import { useLocation } from 'wouter';
import { Business, Category } from '@shared/schema';

const categoryIcons = {
  comida: UtensilsCrossed,
  lazer: Gamepad2,
  mercados: ShoppingCart,
  hoteis: Bed,
  saude: Heart,
  servicos: Wrench,
};

export default function Home() {
  const [, setLocation] = useLocation();
  const { location: userLocation, getCurrentLocation } = useGeolocation();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Fetch categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  // Fetch featured businesses
  const { data: featuredBusinesses = [] } = useQuery<(Business & { categoryName?: string; distance?: number; isFavorited?: boolean })[]>({
    queryKey: ['/api/businesses/featured'],
  });

  // Stats
  const { data: stats } = useQuery<{
    totalBusinesses: number;
    totalUsers: number;
    averageRating: number;
    totalCities: number;
  }>({
    queryKey: ['/api/stats'],
  });

  const handleSearch = (query: string) => {
    setLocation(`/app/search?q=${encodeURIComponent(query)}`);
  };

  const handleCategoryClick = (categorySlug: string) => {
    setSelectedCategory(categorySlug);
    setLocation(`/app/search?category=${categorySlug}`);
  };

  const handleBusinessClick = (businessId: number) => {
    setLocation(`/app/business/${businessId}`);
  };

  const handleToggleFavorite = (businessId: number) => {
    // TODO: Implement favorite toggle API call
    console.log('Toggle favorite for business:', businessId);
  };

  return (
    <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
      <Navbar />
      {/* Hero Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Descubra o melhor da sua{' '}
            <span className="gradient-text">região</span>
          </h2>
          <p className="text-xl text-miun-text-secondary mb-8 max-w-2xl mx-auto">
            Encontre restaurantes, lazer, serviços e muito mais. Tudo em um só lugar, próximo de você.
          </p>

          <SearchBar
            onSearch={handleSearch}
            location={userLocation ? 'Localização atual' : 'São Paulo, SP'}
            onLocationChange={getCurrentLocation}
          />
        </div>
      </section>
      {/* Exclusivo Miun - Premium Sponsored Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold gradient-text mb-2">Exclusivo Miun</h3>
            <p className="text-miun-text-secondary text-sm">Ofertas premium selecionadas especialmente para você</p>
          </div>

          <ExclusiveMiunCarousel />
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-bold">Explore por categoria</h3>
            <button
              onClick={() => setLocation('/app/search')}
              className="text-orange-500 hover:text-orange-400 font-medium text-sm transition-all duration-200 hover:underline flex items-center gap-1"
            >
              Ver todas
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map((category) => {
              const IconComponent = categoryIcons[category.slug as keyof typeof categoryIcons] || UtensilsCrossed;
              return (
                <CategoryCard
                  key={category.id}
                  name={category.name}
                  icon={IconComponent}
                  businessCount={category.businessCount || 0}
                  isActive={selectedCategory === category.slug}
                  onClick={() => handleCategoryClick(category.slug)}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Melhores Experiências Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-3xl font-bold gradient-text">Melhores Experiências</h3>
            <div className="hidden md:block text-miun-text-secondary text-sm">
              Experiências premium selecionadas
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Card 1 - Restaurante */}
            <div className="relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-lg rounded-2xl overflow-hidden border border-orange-500/20 hover:border-orange-500/60 transition-all duration-500 group cursor-pointer transform hover:scale-105 hover:rotate-1 shadow-2xl hover:shadow-orange-500/20">
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Floating orbs */}
              <div className="absolute top-4 left-4 w-2 h-2 bg-orange-500/60 rounded-full animate-pulse"></div>
              <div className="absolute bottom-6 right-6 w-1 h-1 bg-pink-500/60 rounded-full animate-pulse delay-300"></div>
              
              {/* Premium star badge */}
              <div className="absolute top-3 right-3 z-20">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 via-pink-500 to-orange-600 flex items-center justify-center shadow-lg animate-pulse">
                    <span className="text-white text-sm font-bold">⭐</span>
                  </div>
                  <div className="absolute inset-0 w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 animate-ping opacity-30"></div>
                </div>
              </div>
              
              {/* Image area with advanced gradients */}
              <div className="aspect-[4/3] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/30 via-pink-500/20 to-orange-600/30"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                
                {/* Animated particles */}
                <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white/40 rounded-full animate-bounce delay-100"></div>
                <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-bounce delay-500"></div>
                
                {/* Shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </div>
              
              <div className="p-5 relative z-10">
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-gradient-to-r from-orange-500/20 to-pink-500/20 border border-orange-500/30 text-orange-400 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm">
                    Comida
                  </span>
                  <span className="text-miun-text-secondary text-xs flex items-center gap-1">
                    <span className="w-1 h-1 bg-orange-500 rounded-full"></span>
                    São Paulo
                  </span>
                </div>
                
                <h4 className="font-bold text-white mb-3 text-lg group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-orange-400 group-hover:to-pink-400 group-hover:bg-clip-text transition-all duration-300">
                  Bistrô Premium
                </h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Heart className="w-4 h-4 text-pink-500 fill-current animate-pulse" />
                      <div className="absolute inset-0 w-4 h-4 text-pink-500 opacity-30 animate-ping"></div>
                    </div>
                    <span className="text-sm font-semibold text-white">1.2k</span>
                  </div>
                  <div className="text-xs text-orange-400 font-medium">
                    Experiência única
                  </div>
                </div>
              </div>
              
              {/* Bottom glow */}
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent"></div>
            </div>

            {/* Card 2 - Hotel */}
            <div className="relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-lg rounded-2xl overflow-hidden border border-blue-500/20 hover:border-blue-500/60 transition-all duration-500 group cursor-pointer transform hover:scale-105 hover:rotate-1 shadow-2xl hover:shadow-blue-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="absolute top-4 left-4 w-2 h-2 bg-blue-500/60 rounded-full animate-pulse"></div>
              <div className="absolute bottom-6 right-6 w-1 h-1 bg-purple-500/60 rounded-full animate-pulse delay-300"></div>
              
              <div className="absolute top-3 right-3 z-20">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-blue-600 flex items-center justify-center shadow-lg animate-pulse">
                    <span className="text-white text-sm font-bold">⭐</span>
                  </div>
                  <div className="absolute inset-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 animate-ping opacity-30"></div>
                </div>
              </div>
              
              <div className="aspect-[4/3] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 via-purple-500/20 to-blue-600/30"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                
                <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white/40 rounded-full animate-bounce delay-100"></div>
                <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-bounce delay-500"></div>
                
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </div>
              
              <div className="p-5 relative z-10">
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 text-blue-400 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm">
                    Hotéis
                  </span>
                  <span className="text-miun-text-secondary text-xs flex items-center gap-1">
                    <span className="w-1 h-1 bg-blue-500 rounded-full"></span>
                    Rio de Janeiro
                  </span>
                </div>
                
                <h4 className="font-bold text-white mb-3 text-lg group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-400 group-hover:to-purple-400 group-hover:bg-clip-text transition-all duration-300">
                  Resort Luxo
                </h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Heart className="w-4 h-4 text-pink-500 fill-current animate-pulse" />
                      <div className="absolute inset-0 w-4 h-4 text-pink-500 opacity-30 animate-ping"></div>
                    </div>
                    <span className="text-sm font-semibold text-white">890</span>
                  </div>
                  <div className="text-xs text-blue-400 font-medium">
                    Vista paradisíaca
                  </div>
                </div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
            </div>

            {/* Card 3 - Lazer */}
            <div className="relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-lg rounded-2xl overflow-hidden border border-green-500/20 hover:border-green-500/60 transition-all duration-500 group cursor-pointer transform hover:scale-105 hover:rotate-1 shadow-2xl hover:shadow-green-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="absolute top-4 left-4 w-2 h-2 bg-green-500/60 rounded-full animate-pulse"></div>
              <div className="absolute bottom-6 right-6 w-1 h-1 bg-teal-500/60 rounded-full animate-pulse delay-300"></div>
              
              <div className="absolute top-3 right-3 z-20">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 via-teal-500 to-green-600 flex items-center justify-center shadow-lg animate-pulse">
                    <span className="text-white text-sm font-bold">⭐</span>
                  </div>
                  <div className="absolute inset-0 w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-teal-500 animate-ping opacity-30"></div>
                </div>
              </div>
              
              <div className="aspect-[4/3] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/30 via-teal-500/20 to-green-600/30"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                
                <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white/40 rounded-full animate-bounce delay-100"></div>
                <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-bounce delay-500"></div>
                
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </div>
              
              <div className="p-5 relative z-10">
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-gradient-to-r from-green-500/20 to-teal-500/20 border border-green-500/30 text-green-400 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm">
                    Lazer
                  </span>
                  <span className="text-miun-text-secondary text-xs flex items-center gap-1">
                    <span className="w-1 h-1 bg-green-500 rounded-full"></span>
                    Belo Horizonte
                  </span>
                </div>
                
                <h4 className="font-bold text-white mb-3 text-lg group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-green-400 group-hover:to-teal-400 group-hover:bg-clip-text transition-all duration-300">
                  Parque Aventura
                </h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Heart className="w-4 h-4 text-pink-500 fill-current animate-pulse" />
                      <div className="absolute inset-0 w-4 h-4 text-pink-500 opacity-30 animate-ping"></div>
                    </div>
                    <span className="text-sm font-semibold text-white">2.1k</span>
                  </div>
                  <div className="text-xs text-green-400 font-medium">
                    Aventura radical
                  </div>
                </div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-green-500/50 to-transparent"></div>
            </div>

            {/* Card 4 - Saúde */}
            <div className="relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-lg rounded-2xl overflow-hidden border border-red-500/20 hover:border-red-500/60 transition-all duration-500 group cursor-pointer transform hover:scale-105 hover:rotate-1 shadow-2xl hover:shadow-red-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="absolute top-4 left-4 w-2 h-2 bg-red-500/60 rounded-full animate-pulse"></div>
              <div className="absolute bottom-6 right-6 w-1 h-1 bg-pink-500/60 rounded-full animate-pulse delay-300"></div>
              
              <div className="absolute top-3 right-3 z-20">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-red-500 via-pink-500 to-red-600 flex items-center justify-center shadow-lg animate-pulse">
                    <span className="text-white text-sm font-bold">⭐</span>
                  </div>
                  <div className="absolute inset-0 w-8 h-8 rounded-full bg-gradient-to-r from-red-500 to-pink-500 animate-ping opacity-30"></div>
                </div>
              </div>
              
              <div className="aspect-[4/3] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/30 via-pink-500/20 to-red-600/30"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                
                <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white/40 rounded-full animate-bounce delay-100"></div>
                <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-bounce delay-500"></div>
                
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </div>
              
              <div className="p-5 relative z-10">
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/30 text-red-400 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm">
                    Saúde
                  </span>
                  <span className="text-miun-text-secondary text-xs flex items-center gap-1">
                    <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                    Salvador
                  </span>
                </div>
                
                <h4 className="font-bold text-white mb-3 text-lg group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-red-400 group-hover:to-pink-400 group-hover:bg-clip-text transition-all duration-300">
                  Spa Wellness
                </h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Heart className="w-4 h-4 text-pink-500 fill-current animate-pulse" />
                      <div className="absolute inset-0 w-4 h-4 text-pink-500 opacity-30 animate-ping"></div>
                    </div>
                    <span className="text-sm font-semibold text-white">650</span>
                  </div>
                  <div className="text-xs text-red-400 font-medium">
                    Relaxamento total
                  </div>
                </div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-500/50 to-transparent"></div>
            </div>

            {/* Card 5 - Serviços */}
            <div className="relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-lg rounded-2xl overflow-hidden border border-purple-500/20 hover:border-purple-500/60 transition-all duration-500 group cursor-pointer transform hover:scale-105 hover:rotate-1 shadow-2xl hover:shadow-purple-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="absolute top-4 left-4 w-2 h-2 bg-purple-500/60 rounded-full animate-pulse"></div>
              <div className="absolute bottom-6 right-6 w-1 h-1 bg-indigo-500/60 rounded-full animate-pulse delay-300"></div>
              
              <div className="absolute top-3 right-3 z-20">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg animate-pulse">
                    <span className="text-white text-sm font-bold">⭐</span>
                  </div>
                  <div className="absolute inset-0 w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 animate-ping opacity-30"></div>
                </div>
              </div>
              
              <div className="aspect-[4/3] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/30 via-indigo-500/20 to-purple-600/30"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                
                <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white/40 rounded-full animate-bounce delay-100"></div>
                <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-bounce delay-500"></div>
                
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </div>
              
              <div className="p-5 relative z-10">
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-gradient-to-r from-purple-500/20 to-indigo-500/20 border border-purple-500/30 text-purple-400 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm">
                    Serviços
                  </span>
                  <span className="text-miun-text-secondary text-xs flex items-center gap-1">
                    <span className="w-1 h-1 bg-purple-500 rounded-full"></span>
                    Brasília
                  </span>
                </div>
                
                <h4 className="font-bold text-white mb-3 text-lg group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-indigo-400 group-hover:bg-clip-text transition-all duration-300">
                  Studio Premium
                </h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Heart className="w-4 h-4 text-pink-500 fill-current animate-pulse" />
                      <div className="absolute inset-0 w-4 h-4 text-pink-500 opacity-30 animate-ping"></div>
                    </div>
                    <span className="text-sm font-semibold text-white">1.5k</span>
                  </div>
                  <div className="text-xs text-purple-400 font-medium">
                    Qualidade excepcional
                  </div>
                </div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
            </div>
          </div>

        </div>
      </section>
      {/* Featured Businesses */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-bold">Destaques próximos a você</h3>
            <button
              onClick={() => setLocation('/app/search')}
              className="text-orange-500 hover:underline"
            >
              Ver todos
            </button>
          </div>

          {featuredBusinesses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredBusinesses.map((business) => (
                <BusinessCard
                  key={business.id}
                  business={business}
                  onClick={() => handleBusinessClick(business.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-miun-text-secondary">
                Nenhum estabelecimento encontrado próximo a você.
              </p>
            </div>
          )}
        </div>
      </section>
      {/* Quick Stats */}
      {stats && (
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl font-bold gradient-text mb-2">
                  {stats.totalBusinesses > 0 ? `${(stats.totalBusinesses / 1000).toFixed(1)}k+` : '0'}
                </div>
                <p className="text-miun-text-secondary">Estabelecimentos</p>
              </div>
              <div>
                <div className="text-3xl font-bold gradient-text mb-2">
                  {stats.totalUsers > 0 ? `${(stats.totalUsers / 1000).toFixed(0)}k+` : '0'}
                </div>
                <p className="text-miun-text-secondary">Usuários ativos</p>
              </div>
              <div>
                <div className="text-3xl font-bold gradient-text mb-2">
                  {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '0.0'}
                </div>
                <p className="text-miun-text-secondary">Avaliação média</p>
              </div>
              <div>
                <div className="text-3xl font-bold gradient-text mb-2">
                  {stats.totalCities || '0'}
                </div>
                <p className="text-miun-text-secondary">Cidades</p>
              </div>
            </div>
          </div>
        </section>
      )}
      {/* Footer */}
      <footer className="bg-miun-dark border-t border-miun-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Miun</h4>
              <p className="text-miun-text-secondary text-sm">Tudo em um só lugar.</p>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Categorias</h4>
              <ul className="space-y-2 text-sm text-miun-text-secondary">
                <li>
                  <button
                    onClick={() => handleCategoryClick('comida')}
                    className="hover:text-orange-500 transition-colors"
                  >
                    Restaurantes
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleCategoryClick('lazer')}
                    className="hover:text-orange-500 transition-colors"
                  >
                    Lazer
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleCategoryClick('servicos')}
                    className="hover:text-orange-500 transition-colors"
                  >
                    Serviços
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleCategoryClick('hoteis')}
                    className="hover:text-orange-500 transition-colors"
                  >
                    Hospedagem
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Suporte</h4>
              <ul className="space-y-2 text-sm text-miun-text-secondary">
                <li>
                  <a href="#" className="hover:text-orange-500 transition-colors">
                    Central de ajuda
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-orange-500 transition-colors">
                    Contato
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-orange-500 transition-colors">
                    Termos de uso
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-orange-500 transition-colors">
                    Privacidade
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Conecte-se</h4>
              <div className="flex space-x-4">
                <a href="#" className="text-miun-text-secondary hover:text-orange-500 transition-colors">
                  <span className="sr-only">Instagram</span>
                  📸
                </a>
                <a href="#" className="text-miun-text-secondary hover:text-orange-500 transition-colors">
                  <span className="sr-only">Facebook</span>
                  📘
                </a>
                <a href="#" className="text-miun-text-secondary hover:text-orange-500 transition-colors">
                  <span className="sr-only">Twitter</span>
                  🐦
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-miun-border mt-8 pt-8 text-center text-miun-text-secondary text-sm">
            <p>&copy; 2024 Miun. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
      <BottomNavigation />
    </div>
  );
}

// Premium Sponsored Carousel Component
function ExclusiveMiunCarousel() {
  const [currentAd, setCurrentAd] = useState(0);
  const [fadeClass, setFadeClass] = useState('opacity-100');

  const premiumAds = [
    {
      id: 1,
      title: "Restaurante Michelin ⭐",
      subtitle: "Experiência gastronômica única",
      description: "Menu degustação exclusivo com chef premiado internacionalmente",
      offer: "30% OFF + vinho premium incluso",
      gradient: "from-orange-500 via-red-500 to-pink-500",
      bgGradient: "from-orange-500/30 to-pink-500/30",
      buttonText: "Reservar Mesa VIP",
      tag: "EXCLUSIVO",
      accent: "🍷"
    },
    {
      id: 2,
      title: "Spa Premium Resort 🏖️",
      subtitle: "Relaxamento total garantido",
      description: "Pacote completo: massagem + hidromassagem + aromaterapia",
      offer: "50% OFF + day use na piscina",
      gradient: "from-blue-500 via-teal-500 to-green-500",
      bgGradient: "from-blue-500/30 to-green-500/30",
      buttonText: "Agendar Spa Day",
      tag: "LIMITADO",
      accent: "🌊"
    },
    {
      id: 3,
      title: "Studio Fitness Elite 💪",
      subtitle: "Transformação corporal premium",
      description: "Personal + nutricionista + bioimpedância + suplementação",
      offer: "6 meses pelo preço de 2",
      gradient: "from-purple-500 via-indigo-500 to-blue-500",
      bgGradient: "from-purple-500/30 to-blue-500/30",
      buttonText: "Começar Jornada",
      tag: "POPULAR",
      accent: "🔥"
    },
    {
      id: 4,
      title: "Hotel Boutique Luxo 🏨",
      subtitle: "Hospedagem de alto padrão",
      description: "Suíte presidencial com vista panorâmica + café da manhã gourmet",
      offer: "3 diárias pelo preço de 1",
      gradient: "from-amber-500 via-yellow-500 to-orange-500",
      bgGradient: "from-amber-500/30 to-orange-500/30",
      buttonText: "Reservar Suíte",
      tag: "PREMIUM",
      accent: "👑"
    },
    {
      id: 5,
      title: "Clínica Estética VIP 💎",
      subtitle: "Beleza e rejuvenescimento",
      description: "Tratamentos faciais avançados + laser + harmonização facial",
      offer: "Pacote completo 60% OFF",
      gradient: "from-pink-500 via-rose-500 to-red-500",
      bgGradient: "from-pink-500/30 to-red-500/30",
      buttonText: "Agendar Consulta",
      tag: "VIP",
      accent: "✨"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setFadeClass('opacity-0');
      
      setTimeout(() => {
        setCurrentAd((prev) => (prev + 1) % premiumAds.length);
        setFadeClass('opacity-100');
      }, 400);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const currentAdData = premiumAds[currentAd];

  return (
    <div className="relative">
      {/* Main Premium Card */}
      <div className={`relative bg-gradient-to-br ${currentAdData.bgGradient} backdrop-blur-xl rounded-3xl overflow-hidden border border-white/20 shadow-2xl hover:shadow-3xl transition-all duration-500 ${fadeClass} group`}>
        {/* Advanced Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/30 via-transparent to-black/50"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
        
        {/* Premium Grain Texture */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-4 left-8 w-1 h-1 bg-white/60 rounded-full animate-pulse"></div>
          <div className="absolute top-12 right-16 w-1 h-1 bg-white/40 rounded-full animate-pulse delay-100"></div>
          <div className="absolute bottom-8 left-16 w-1 h-1 bg-white/50 rounded-full animate-pulse delay-200"></div>
          <div className="absolute bottom-16 right-8 w-1 h-1 bg-white/30 rounded-full animate-pulse delay-300"></div>
          <div className="absolute top-1/2 right-1/4 w-1 h-1 bg-white/40 rounded-full animate-pulse delay-400"></div>
          <div className="absolute bottom-1/3 left-1/3 w-1 h-1 bg-white/35 rounded-full animate-pulse delay-500"></div>
        </div>
        
        {/* Ultra Premium Floating Elements */}
        <div className="absolute top-6 right-6 w-4 h-4 bg-white/40 rounded-full animate-pulse shadow-lg"></div>
        <div className="absolute bottom-8 left-8 w-3 h-3 bg-white/30 rounded-full animate-pulse delay-300 shadow-md"></div>
        <div className="absolute top-1/3 left-1/4 w-2 h-2 bg-white/50 rounded-full animate-bounce delay-500 shadow-sm"></div>
        <div className="absolute bottom-1/4 right-1/3 w-2 h-2 bg-white/35 rounded-full animate-bounce delay-700"></div>
        
        {/* Premium Shimmer Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1500"></div>
        
        {/* Glow Border Effect */}
        <div className={`absolute inset-0 rounded-3xl bg-gradient-to-r ${currentAdData.gradient} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500`}></div>

        {/* Content Container */}
        <div className="relative z-10 p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Left Content */}
            <div className="flex-1 text-center md:text-left">
              {/* Ultra Premium Tag */}
              <div className="inline-flex items-center gap-3 mb-6">
                <span className={`px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r ${currentAdData.gradient} shadow-xl animate-pulse border border-white/20 backdrop-blur-sm`}>
                  {currentAdData.tag}
                </span>
                <span className="text-2xl animate-bounce">{currentAdData.accent}</span>
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-white/40 rounded-full animate-pulse delay-200"></div>
                  <div className="w-2 h-2 bg-white/50 rounded-full animate-pulse delay-400"></div>
                </div>
              </div>

              {/* Enhanced Title */}
              <h4 className={`text-3xl md:text-5xl font-black mb-4 bg-gradient-to-r ${currentAdData.gradient} bg-clip-text text-transparent drop-shadow-lg`}>
                {currentAdData.title}
              </h4>

              {/* Subtitle */}
              <p className="text-white/90 text-lg md:text-xl mb-4 font-medium">
                {currentAdData.subtitle}
              </p>

              {/* Description */}
              <p className="text-white/70 mb-6 text-sm md:text-base leading-relaxed">
                {currentAdData.description}
              </p>

              {/* Ultra Premium Offer */}
              <div className="mb-10">
                <div className={`relative inline-block px-8 py-4 rounded-3xl bg-gradient-to-r ${currentAdData.gradient} text-white font-black text-xl shadow-2xl transform hover:scale-110 transition-all duration-300 border-2 border-white/30`}>
                  <div className="absolute inset-0 bg-white/20 rounded-3xl blur opacity-50"></div>
                  <div className="relative z-10 flex items-center gap-2">
                    <span>🎯</span>
                    {currentAdData.offer}
                  </div>
                </div>
              </div>

              {/* Ultra Premium CTA Button */}
              <button className={`group relative px-10 py-5 bg-gradient-to-r ${currentAdData.gradient} text-white font-black text-lg rounded-3xl shadow-2xl hover:shadow-3xl transform hover:scale-110 hover:rotate-1 transition-all duration-500 flex items-center gap-4 mx-auto md:mx-0 border-2 border-white/30 overflow-hidden`}>
                <div className="absolute inset-0 bg-white/10 transform skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                <span className="relative z-10">{currentAdData.buttonText}</span>
                <div className="relative z-10 flex items-center">
                  <svg className="w-6 h-6 group-hover:translate-x-2 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                  <div className="ml-2 w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </button>
            </div>

            {/* Ultra Premium Visual Element */}
            <div className="flex-shrink-0">
              <div className={`relative w-40 h-40 md:w-56 md:h-56 rounded-3xl bg-gradient-to-br ${currentAdData.gradient} opacity-30 overflow-hidden group-hover:opacity-40 transition-all duration-500`}>
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
                
                {/* Floating Elements Inside */}
                <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-white/60 rounded-full animate-bounce delay-100"></div>
                <div className="absolute bottom-1/4 right-1/4 w-2 h-2 bg-white/40 rounded-full animate-bounce delay-300"></div>
                
                {/* Central Premium Element */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <div className={`w-20 h-20 md:w-28 md:h-28 rounded-3xl bg-gradient-to-br ${currentAdData.gradient} animate-pulse shadow-2xl border-4 border-white/30 backdrop-blur-sm`}>
                    <div className="absolute inset-0 rounded-3xl bg-white/20 animate-ping"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-2xl md:text-3xl">
                      {currentAdData.accent}
                    </div>
                  </div>
                </div>
                
                {/* Orbiting Elements */}
                <div className="absolute top-2 right-2 w-2 h-2 bg-white/50 rounded-full animate-spin"></div>
                <div className="absolute bottom-2 left-2 w-2 h-2 bg-white/40 rounded-full animate-spin delay-500"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Glow Line */}
        <div className={`absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r ${currentAdData.gradient} opacity-60`}></div>
      </div>

      {/* Indicators */}
      <div className="flex justify-center mt-6 gap-3">
        {premiumAds.map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setFadeClass('opacity-0');
              setTimeout(() => {
                setCurrentAd(index);
                setFadeClass('opacity-100');
              }, 400);
            }}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentAd 
                ? `bg-gradient-to-r ${currentAdData.gradient} shadow-lg scale-125` 
                : 'bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
