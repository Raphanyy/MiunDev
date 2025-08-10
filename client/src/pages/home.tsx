import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  UtensilsCrossed,
  Gamepad2,
  ShoppingCart,
  Bed,
  Heart,
  Wrench,
  X,
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { AdvancedSearchBar } from '@/components/advanced-search-bar';
import { CategoryCard } from '@/components/category-card';
import { BusinessCard } from '@/components/business-card';
import { SubcategoryModal } from '@/components/subcategory-modal';
import { Footer } from '@/components/footer';
import { useGeolocation } from '@/hooks/use-geolocation';
import { useLocation } from 'wouter';
import { Business, Category, Subcategory } from '@shared/schema';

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
  const [subcategoryModal, setSubcategoryModal] = useState<{
    isOpen: boolean;
    category: Category | null;
  }>({ isOpen: false, category: null });
  const [searchResults, setSearchResults] = useState<Business[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Fetch categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  // Fetch featured businesses with personalization
  const { data: featuredBusinesses = [] } = useQuery<(Business & { categoryName?: string; distance?: number; isFavorited?: boolean })[]>({
    queryKey: ['/api/businesses/featured'],
    queryFn: async () => {
      const token = localStorage.getItem('auth_token');
      let url = '/api/businesses/featured';
      
      // Add user ID for personalized recommendations if logged in
      if (token) {
        try {
          const tokenPayload = JSON.parse(atob(token.split('.')[1]));
          url += `?userId=${tokenPayload.userId}`;
        } catch (error) {
          console.error('Error parsing token:', error);
        }
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch featured businesses');
      }
      return response.json();
    },
  });

  // Fetch nearby businesses based on user location (simplified: bairro, cidade, estado)
  const [userLocationData, setUserLocationData] = useState<{
    neighborhood?: string;
    city?: string;
    state?: string;
  }>({});

  const { data: nearbyBusinesses = [], isLoading: isLoadingNearby } = useQuery<(Business & { proximityScore?: number; isFavorited?: boolean })[]>({
    queryKey: ['/api/businesses/nearby', userLocationData],
    queryFn: async () => {
      const token = localStorage.getItem('auth_token');
      let userId = null;
      
      if (token) {
        try {
          const tokenPayload = JSON.parse(atob(token.split('.')[1]));
          userId = tokenPayload.userId;
        } catch (error) {
          console.error('Error parsing token:', error);
        }
      }

      const params = new URLSearchParams();
      if (userLocationData.neighborhood) params.append('neighborhood', userLocationData.neighborhood);
      if (userLocationData.city) params.append('city', userLocationData.city);
      if (userLocationData.state) params.append('state', userLocationData.state);
      if (userId) params.append('userId', userId.toString());

      const url = `/api/businesses/nearby?${params.toString()}`;
      console.log('Fetching nearby businesses from:', url);
      console.log('Location data:', userLocationData);

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch nearby businesses');
      }
      const data = await response.json();
      console.log('Nearby businesses response:', data);
      return data;
    },
    enabled: !!(userLocationData.neighborhood || userLocationData.city || userLocationData.state),
  });

  // Fetch stats
  const { data: stats } = useQuery<{
    totalBusinesses: number;
    totalUsers: number;
    averageRating: string;
    totalCities: number;
  }>({
    queryKey: ['/api/stats'],
  });

  const handleSearchResults = (results: Business[]) => {
    setSearchResults(results);
    setShowSearchResults(results.length > 0);
  };
  
  const handleSearchLoading = (loading: boolean) => {
    setIsSearching(loading);
  };

  // Reset search results when user interacts with categories
  const handleCategoryClickWithReset = (categorySlug: string) => {
    setShowSearchResults(false);
    setSearchResults([]);
    handleCategoryClick(categorySlug);
  };

  const handleCategoryClick = (categorySlug: string) => {
    // Navigate directly to search with category filter
    setLocation(`/app/search?category=${categorySlug}`);
  };

  const handleSubcategorySelect = (subcategory: Subcategory) => {
    setLocation(`/app/search?subcategory=${subcategory.slug}`);
  };

  const handleBusinessClick = (businessId: number) => {
    setLocation(`/app/business/${businessId}`);
  };

  const handleToggleFavorite = (businessId: number) => {
    // TODO: Implement favorite toggle API call
    console.log('Toggle favorite for business:', businessId);
  };

  // Function to set user location for nearby businesses
  const handleLocationInput = (locationData: {
    neighborhood?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  }) => {
    setUserLocationData(locationData);
  };

  // Auto-detect location when component mounts
  useEffect(() => {
    // Test with simplified location format: bairro, cidade, estado
    setUserLocationData({
      neighborhood: 'Ilha do Governador',
      city: 'Rio de Janeiro', 
      state: 'Rio de Janeiro'
    });
  }, []);

  // Add real-time location input interface
  const [showLocationInput, setShowLocationInput] = useState(false);
  const [tempLocationData, setTempLocationData] = useState(userLocationData);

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

          <AdvancedSearchBar
            onResults={handleSearchResults}
            onLoading={handleSearchLoading}
            userLocation={userLocationData}
          />
          
          {/* Botão para configurar localização em tempo real */}
          <div className="mt-4">
            <button
              onClick={() => setShowLocationInput(!showLocationInput)}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-lg font-medium hover:from-orange-600 hover:to-pink-600 transition-all duration-200"
            >
              {showLocationInput ? 'Ocultar' : 'Configurar Localização'}
            </button>
          </div>

          {/* Interface de entrada de localização simplificada */}
          {showLocationInput && (
            <div className="mt-6 bg-miun-card/50 backdrop-blur-xl rounded-2xl p-6 border border-miun-border/30">
              <h4 className="text-lg font-semibold text-white mb-4">Configure sua localização (Bairro, Cidade, Estado):</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Bairro (ex: Ilha do Governador)"
                  value={tempLocationData.neighborhood || ''}
                  onChange={(e) => setTempLocationData(prev => ({ ...prev, neighborhood: e.target.value }))}
                  className="px-4 py-2 bg-miun-card border border-miun-border rounded-lg text-white placeholder-miun-text-secondary focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Cidade (ex: Rio de Janeiro)"
                  value={tempLocationData.city || ''}
                  onChange={(e) => setTempLocationData(prev => ({ ...prev, city: e.target.value }))}
                  className="px-4 py-2 bg-miun-card border border-miun-border rounded-lg text-white placeholder-miun-text-secondary focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Estado (ex: Rio de Janeiro)"
                  value={tempLocationData.state || ''}
                  onChange={(e) => setTempLocationData(prev => ({ ...prev, state: e.target.value }))}
                  className="px-4 py-2 bg-miun-card border border-miun-border rounded-lg text-white placeholder-miun-text-secondary focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div className="mt-3 text-sm text-miun-text-secondary">
                Formato correto: "Ilha do Governador, Rio de Janeiro, Rio de Janeiro"
              </div>
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    setUserLocationData(tempLocationData);
                    setShowLocationInput(false);
                  }}
                  className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium hover:from-green-600 hover:to-emerald-600 transition-all duration-200"
                >
                  Buscar Negócios Próximos
                </button>
                <button
                  onClick={() => {
                    setUserLocationData({});
                    setTempLocationData({});
                    setShowLocationInput(false);
                  }}
                  className="px-6 py-2 bg-miun-card border border-miun-border text-miun-text-secondary rounded-lg font-medium hover:bg-miun-border/50 transition-all duration-200"
                >
                  Limpar
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Melhores Experiências Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-bold gradient-text mb-2">Melhores Experiências</h3>
              <p className="text-miun-text-secondary">Negócios com as melhores avaliações da região</p>
            </div>
            <button 
              onClick={() => setLocation('/app/search')}
              className="text-orange-500 hover:text-orange-400 font-medium text-sm transition-all duration-200 hover:underline flex items-center gap-1"
            >
              Ver todos
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredBusinesses.slice(0, 6).map((business) => (
              <BusinessCard
                key={business.id}
                business={business}
                onClick={() => handleBusinessClick(business.id)}
                onToggleFavorite={() => handleToggleFavorite(business.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Search Results Section */}
      {showSearchResults && (
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold">
                Resultados da busca 
                <span className="text-orange-500">({searchResults.length})</span>
              </h3>
              <button
                onClick={() => setShowSearchResults(false)}
                className="text-miun-text-secondary hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isSearching ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-miun-card rounded-2xl p-6 animate-pulse">
                    <div className="aspect-[4/3] bg-miun-dark rounded-xl mb-4"></div>
                    <div className="h-4 bg-miun-dark rounded mb-2"></div>
                    <div className="h-3 bg-miun-dark rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchResults.map((business) => (
                  <BusinessCard
                    key={business.id}
                    business={business}
                    onClick={() => handleBusinessClick(business.id)}
                    onToggleFavorite={() => handleToggleFavorite(business.id)}
                  />
                ))}
              </div>
            )}

            {!isSearching && searchResults.length === 0 && (
              <div className="text-center py-12">
                <p className="text-miun-text-secondary">
                  Nenhum resultado encontrado para sua busca.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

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
                  onClick={() => handleCategoryClickWithReset(category.slug)}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Principais Destaques Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-bold gradient-text mb-2">Principais Destaques</h3>
              <p className="text-miun-text-secondary">Negócios em destaque na sua região</p>
            </div>
            <button 
              onClick={() => setLocation('/app/search')}
              className="text-orange-500 hover:text-orange-400 font-medium text-sm transition-all duration-200 hover:underline flex items-center gap-1"
            >
              Ver todos
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Premium Business Card 1 - Restaurant */}
            <div className="group relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl overflow-hidden border border-miun-border/50 hover:border-orange-500/30 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/3 to-red-500/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="aspect-[4/3] relative overflow-hidden bg-gradient-to-br from-orange-700/20 to-red-700/20">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute top-3 right-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-medium border border-yellow-500/30">
                    Premium
                  </span>
                </div>
                
                <div className="absolute top-3 left-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-red-500/80 backdrop-blur-sm text-white text-xs font-medium">
                    Restaurante
                  </span>
                </div>
              </div>

              <div className="p-4 relative z-10">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-white text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Villa Italiana
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-xs font-medium">4.8</span>
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-xs mb-3 line-clamp-2">
                  Autêntica culinária italiana com ambiente aconchegante e vista panorâmica.
                </p>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-miun-text-secondary">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 616 0z"/>
                    </svg>
                    <span>Itaim Bibi, SP</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-miun-text-secondary text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      <span>256</span>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-blue-500/20 text-blue-400 text-xs font-medium">
                      $$
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium Business Card 2 - Spa */}
            <div className="group relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl overflow-hidden border border-miun-border/50 hover:border-purple-500/30 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/3 to-pink-500/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="aspect-[4/3] relative overflow-hidden bg-gradient-to-br from-purple-700/20 to-pink-700/20">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute top-3 right-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-medium border border-yellow-500/30">
                    Premium
                  </span>
                </div>
                
                <div className="absolute top-3 left-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-purple-500/80 backdrop-blur-sm text-white text-xs font-medium">
                    Spa & Wellness
                  </span>
                </div>
              </div>

              <div className="p-4 relative z-10">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-white text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Zen Wellness
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-xs font-medium">4.9</span>
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-xs mb-3 line-clamp-2">
                  Tratamentos exclusivos de relaxamento e rejuvenescimento em ambiente luxuoso.
                </p>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-miun-text-secondary">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 616 0z"/>
                    </svg>
                    <span>Vila Madalena, SP</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-miun-text-secondary text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      <span>189</span>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-purple-500/20 text-purple-400 text-xs font-medium">
                      $$$
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium Business Card 3 - Hotel */}
            <div className="group relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl overflow-hidden border border-miun-border/50 hover:border-blue-500/30 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/3 to-cyan-500/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="aspect-[4/3] relative overflow-hidden bg-gradient-to-br from-blue-700/20 to-cyan-700/20">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute top-3 right-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-medium border border-yellow-500/30">
                    Premium
                  </span>
                </div>
                
                <div className="absolute top-3 left-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-blue-500/80 backdrop-blur-sm text-white text-xs font-medium">
                    Hotel
                  </span>
                </div>
              </div>

              <div className="p-4 relative z-10">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-white text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Grand Palace
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-xs font-medium">4.7</span>
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-xs mb-3 line-clamp-2">
                  Hotel 5 estrelas com vista para o mar e serviços de primeira classe.
                </p>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-miun-text-secondary">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 616 0z"/>
                    </svg>
                    <span>Copacabana, RJ</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-miun-text-secondary text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      <span>342</span>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-blue-500/20 text-blue-400 text-xs font-medium">
                      $$$$
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium Business Card 4 - Academy */}
            <div className="group relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl overflow-hidden border border-miun-border/50 hover:border-green-500/30 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/3 to-emerald-500/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="aspect-[4/3] relative overflow-hidden bg-gradient-to-br from-green-700/20 to-emerald-700/20">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute top-3 right-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-medium border border-yellow-500/30">
                    Premium
                  </span>
                </div>
                
                <div className="absolute top-3 left-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-green-500/80 backdrop-blur-sm text-white text-xs font-medium">
                    Academia
                  </span>
                </div>
              </div>

              <div className="p-4 relative z-10">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-white text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Elite Fitness
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-xs font-medium">4.6</span>
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-xs mb-3 line-clamp-2">
                  Equipamentos de última geração e personal trainers especializados.
                </p>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-miun-text-secondary">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 616 0z"/>
                    </svg>
                    <span>Moema, SP</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-miun-text-secondary text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      <span>198</span>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-green-500/20 text-green-400 text-xs font-medium">
                      $$
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ao Seu Redor Section - Real Data Only */}
      {nearbyBusinesses.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h3 className="text-3xl font-bold gradient-text mb-2">Ao Seu Redor</h3>
                <p className="text-miun-text-secondary">
                  Negócios próximos à sua localização • {nearbyBusinesses.length} encontrados
                </p>
              </div>
              <button 
                onClick={() => setLocation('/app/search')}
                className="text-orange-500 hover:text-orange-400 font-medium text-sm transition-all duration-200 hover:underline flex items-center gap-1"
              >
                Ver todos
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {nearbyBusinesses.slice(0, 6).map((business) => (
                <BusinessCard
                  key={business.id}
                  business={business}
                  onClick={() => handleBusinessClick(business.id)}
                  onToggleFavorite={() => handleToggleFavorite(business.id)}
                  showProximityBadge={true}
                />
              ))}
            </div>
          </div>
        </section>
      )}



      {/* Stats Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-miun-card/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold gradient-text mb-4">Números que impressionam</h3>
            <p className="text-miun-text-secondary max-w-2xl mx-auto">
              Nossa plataforma conecta milhares de pessoas aos melhores negócios locais
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">
                {stats?.totalBusinesses || 0}
              </div>
              <div className="text-miun-text-secondary">Negócios</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">
                {stats?.totalUsers || 0}
              </div>
              <div className="text-miun-text-secondary">Usuários</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">
                {stats?.averageRating ? Number(stats.averageRating).toFixed(1) : "0.0"}
              </div>
              <div className="text-miun-text-secondary">Avaliação</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">
                {stats?.totalCities || 0}
              </div>
              <div className="text-miun-text-secondary">Cidades</div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <BottomNavigation />

      {/* Subcategory Modal */}
      {subcategoryModal.category && (
        <SubcategoryModal
          category={subcategoryModal.category}
          isOpen={subcategoryModal.isOpen}
          onClose={() => setSubcategoryModal({ isOpen: false, category: null })}
          onSubcategorySelect={handleSubcategorySelect}
        />
      )}
    </div>
  );
}