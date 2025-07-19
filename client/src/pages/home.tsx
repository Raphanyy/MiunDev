import { useState } from 'react';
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
      {/* Categories Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-2xl font-bold mb-8 text-center">Explore por categoria</h3>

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
            <div className="relative bg-miun-card rounded-xl overflow-hidden border border-miun-border/30 hover:border-orange-500/50 transition-all duration-300 group cursor-pointer">
              <div className="absolute top-3 right-3 z-10">
                <div className="w-6 h-6 rounded-full premium-gradient flex items-center justify-center animate-pulse">
                  <span className="text-white text-xs">⭐</span>
                </div>
              </div>
              
              <div className="aspect-[4/3] bg-gradient-to-br from-orange-500/20 to-pink-500/20 relative overflow-hidden">
                <div className="absolute inset-0 opacity-30"></div>
              </div>
              
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-orange-500/20 text-orange-500 px-2 py-1 rounded-full text-xs font-medium">
                    Comida
                  </span>
                  <span className="text-miun-text-secondary text-xs">São Paulo</span>
                </div>
                
                <h4 className="font-semibold text-white mb-2 group-hover:text-orange-500 transition-colors">
                  Bistrô Premium
                </h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Heart className="w-4 h-4 text-pink-500 fill-current" />
                    <span className="text-sm text-miun-text-secondary">1.2k</span>
                  </div>
                  <div className="text-xs text-miun-text-secondary">
                    Experiência única
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2 - Hotel */}
            <div className="relative bg-miun-card rounded-xl overflow-hidden border border-miun-border/30 hover:border-orange-500/50 transition-all duration-300 group cursor-pointer">
              <div className="absolute top-3 right-3 z-10">
                <div className="w-6 h-6 rounded-full premium-gradient flex items-center justify-center animate-pulse">
                  <span className="text-white text-xs">⭐</span>
                </div>
              </div>
              
              <div className="aspect-[4/3] bg-gradient-to-br from-blue-500/20 to-purple-500/20 relative overflow-hidden">
                <div className="absolute inset-0 opacity-30"></div>
              </div>
              
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full text-xs font-medium">
                    Hotéis
                  </span>
                  <span className="text-miun-text-secondary text-xs">Rio de Janeiro</span>
                </div>
                
                <h4 className="font-semibold text-white mb-2 group-hover:text-orange-500 transition-colors">
                  Resort Luxo
                </h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Heart className="w-4 h-4 text-pink-500 fill-current" />
                    <span className="text-sm text-miun-text-secondary">890</span>
                  </div>
                  <div className="text-xs text-miun-text-secondary">
                    Vista paradisíaca
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3 - Lazer */}
            <div className="relative bg-miun-card rounded-xl overflow-hidden border border-miun-border/30 hover:border-orange-500/50 transition-all duration-300 group cursor-pointer">
              <div className="absolute top-3 right-3 z-10">
                <div className="w-6 h-6 rounded-full premium-gradient flex items-center justify-center animate-pulse">
                  <span className="text-white text-xs">⭐</span>
                </div>
              </div>
              
              <div className="aspect-[4/3] bg-gradient-to-br from-green-500/20 to-teal-500/20 relative overflow-hidden">
                <div className="absolute inset-0 opacity-30"></div>
              </div>
              
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded-full text-xs font-medium">
                    Lazer
                  </span>
                  <span className="text-miun-text-secondary text-xs">Belo Horizonte</span>
                </div>
                
                <h4 className="font-semibold text-white mb-2 group-hover:text-orange-500 transition-colors">
                  Parque Aventura
                </h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Heart className="w-4 h-4 text-pink-500 fill-current" />
                    <span className="text-sm text-miun-text-secondary">2.1k</span>
                  </div>
                  <div className="text-xs text-miun-text-secondary">
                    Aventura radical
                  </div>
                </div>
              </div>
            </div>

            {/* Card 4 - Saúde */}
            <div className="relative bg-miun-card rounded-xl overflow-hidden border border-miun-border/30 hover:border-orange-500/50 transition-all duration-300 group cursor-pointer">
              <div className="absolute top-3 right-3 z-10">
                <div className="w-6 h-6 rounded-full premium-gradient flex items-center justify-center animate-pulse">
                  <span className="text-white text-xs">⭐</span>
                </div>
              </div>
              
              <div className="aspect-[4/3] bg-gradient-to-br from-red-500/20 to-pink-500/20 relative overflow-hidden">
                <div className="absolute inset-0 opacity-30"></div>
              </div>
              
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-red-500/20 text-red-400 px-2 py-1 rounded-full text-xs font-medium">
                    Saúde
                  </span>
                  <span className="text-miun-text-secondary text-xs">Salvador</span>
                </div>
                
                <h4 className="font-semibold text-white mb-2 group-hover:text-orange-500 transition-colors">
                  Spa Wellness
                </h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Heart className="w-4 h-4 text-pink-500 fill-current" />
                    <span className="text-sm text-miun-text-secondary">650</span>
                  </div>
                  <div className="text-xs text-miun-text-secondary">
                    Relaxamento total
                  </div>
                </div>
              </div>
            </div>

            {/* Card 5 - Serviços */}
            <div className="relative bg-miun-card rounded-xl overflow-hidden border border-miun-border/30 hover:border-orange-500/50 transition-all duration-300 group cursor-pointer">
              <div className="absolute top-3 right-3 z-10">
                <div className="w-6 h-6 rounded-full premium-gradient flex items-center justify-center animate-pulse">
                  <span className="text-white text-xs">⭐</span>
                </div>
              </div>
              
              <div className="aspect-[4/3] bg-gradient-to-br from-purple-500/20 to-indigo-500/20 relative overflow-hidden">
                <div className="absolute inset-0 opacity-30"></div>
              </div>
              
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded-full text-xs font-medium">
                    Serviços
                  </span>
                  <span className="text-miun-text-secondary text-xs">Brasília</span>
                </div>
                
                <h4 className="font-semibold text-white mb-2 group-hover:text-orange-500 transition-colors">
                  Studio Premium
                </h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Heart className="w-4 h-4 text-pink-500 fill-current" />
                    <span className="text-sm text-miun-text-secondary">1.5k</span>
                  </div>
                  <div className="text-xs text-miun-text-secondary">
                    Qualidade excepcional
                  </div>
                </div>
              </div>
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
