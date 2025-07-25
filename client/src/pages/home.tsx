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

  // Fetch nearby businesses based on user location
  const [userLocationData, setUserLocationData] = useState<{
    neighborhood?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  }>({});

  const { data: nearbyBusinesses = [] } = useQuery<(Business & { categoryName?: string; isFavorited?: boolean; proximityScore?: number })[]>({
    queryKey: ['/api/businesses/nearby', userLocationData],
    queryFn: async () => {
      const token = localStorage.getItem('auth_token');
      let url = '/api/businesses/nearby';
      
      const params = new URLSearchParams();
      if (userLocationData.neighborhood) params.append('neighborhood', userLocationData.neighborhood);
      if (userLocationData.city) params.append('city', userLocationData.city);
      if (userLocationData.state) params.append('state', userLocationData.state);
      if (userLocationData.zipCode) params.append('zipCode', userLocationData.zipCode);
      
      if (token) {
        try {
          const tokenPayload = JSON.parse(atob(token.split('.')[1]));
          params.append('userId', tokenPayload.userId.toString());
        } catch (error) {
          console.error('Error parsing token:', error);
        }
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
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
    enabled: Object.keys(userLocationData).length > 0, // Only run when location data is available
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
    const category = categories.find(cat => cat.slug === categorySlug);
    if (category) {
      setSubcategoryModal({ isOpen: true, category });
    }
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
    // Test with real business location data to demonstrate proximity filtering
    setUserLocationData({
      neighborhood: 'Ilha do Governador',
      city: 'Rio de Janeiro',
      state: 'Rio de Janeiro',
      zipCode: '21921380'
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

          <SearchBar
            onSearch={handleSearch}
            location={userLocationData.city && userLocationData.state ? 
              `${userLocationData.neighborhood || userLocationData.city}, ${userLocationData.state}` : 
              'São Paulo, SP'}
            onLocationChange={getCurrentLocation}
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

          {/* Interface de entrada de localização */}
          {showLocationInput && (
            <div className="mt-6 bg-miun-card/50 backdrop-blur-xl rounded-2xl p-6 border border-miun-border/30">
              <h4 className="text-lg font-semibold text-white mb-4">Configure sua localização para encontrar negócios próximos:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Bairro"
                  value={tempLocationData.neighborhood || ''}
                  onChange={(e) => setTempLocationData(prev => ({ ...prev, neighborhood: e.target.value }))}
                  className="px-4 py-2 bg-miun-card border border-miun-border rounded-lg text-white placeholder-miun-text-secondary focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Cidade"
                  value={tempLocationData.city || ''}
                  onChange={(e) => setTempLocationData(prev => ({ ...prev, city: e.target.value }))}
                  className="px-4 py-2 bg-miun-card border border-miun-border rounded-lg text-white placeholder-miun-text-secondary focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Estado"
                  value={tempLocationData.state || ''}
                  onChange={(e) => setTempLocationData(prev => ({ ...prev, state: e.target.value }))}
                  className="px-4 py-2 bg-miun-card border border-miun-border rounded-lg text-white placeholder-miun-text-secondary focus:border-orange-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="CEP"
                  value={tempLocationData.zipCode || ''}
                  onChange={(e) => setTempLocationData(prev => ({ ...prev, zipCode: e.target.value }))}
                  className="px-4 py-2 bg-miun-card border border-miun-border rounded-lg text-white placeholder-miun-text-secondary focus:border-orange-500 focus:outline-none"
                />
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

      {/* Melhores Experiências Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 overflow-hidden relative">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-3xl font-bold gradient-text">Melhores Experiências</h3>
            <div className="hidden md:block text-miun-text-secondary text-sm">
              Experiências premium selecionadas
            </div>
          </div>

          {/* Infinite Scrolling Cards Container */}
          <div className="relative w-full overflow-hidden carousel-container">
            <div className="flex gap-8 animate-scroll-left relative z-10">
              {/* Cards duplicados para criar efeito infinito */}
              {[...Array(2)].map((_, setIndex) => (
                <div key={setIndex} className="flex gap-8 min-w-fit">
                  
                  {/* Card 1 - Restaurante */}
                  <div className="w-80 flex-shrink-0 relative bg-gradient-to-br from-miun-card/90 to-miun-card/60 backdrop-blur-xl rounded-2xl overflow-hidden carousel-card group cursor-pointer shadow-2xl transition-all duration-300" style={{"--border-color": "#FF5E3A"} as React.CSSProperties}>
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="absolute top-4 left-4 w-2 h-2 bg-orange-500/60 rounded-full animate-pulse"></div>
                    <div className="absolute bottom-6 right-6 w-1 h-1 bg-pink-500/60 rounded-full animate-pulse delay-300"></div>
                    <div className="absolute top-3 right-3 z-20">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 via-pink-500 to-orange-600 flex items-center justify-center shadow-lg animate-pulse">
                          <span className="text-white text-sm font-bold">⭐</span>
                        </div>
                        <div className="absolute inset-0 w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 animate-ping opacity-30"></div>
                      </div>
                    </div>
                    
                    <div className="aspect-[4/3] relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/30 via-pink-500/20 to-orange-600/30"></div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                      <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white/40 rounded-full animate-bounce delay-100"></div>
                      <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-bounce delay-500"></div>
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
                      <h4 className="font-bold text-white mb-3 text-lg group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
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
                  </div>

                  {/* Card 2 - Lazer */}
                  <div className="w-80 flex-shrink-0 relative bg-gradient-to-br from-miun-card/90 to-miun-card/60 backdrop-blur-xl rounded-2xl overflow-hidden carousel-card group cursor-pointer shadow-2xl transition-all duration-300" style={{"--border-color": "#FD2062"} as React.CSSProperties}>
                    <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="absolute top-4 left-4 w-2 h-2 bg-pink-500/60 rounded-full animate-pulse"></div>
                    <div className="absolute bottom-6 right-6 w-1 h-1 bg-purple-500/60 rounded-full animate-pulse delay-300"></div>
                    <div className="absolute top-3 right-3 z-20">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-pink-600 flex items-center justify-center shadow-lg animate-pulse">
                          <span className="text-white text-sm font-bold">🎮</span>
                        </div>
                        <div className="absolute inset-0 w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 animate-ping opacity-30"></div>
                      </div>
                    </div>
                    <div className="aspect-[4/3] relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-pink-500/30 via-purple-500/20 to-pink-600/30"></div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                      <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white/40 rounded-full animate-bounce delay-100"></div>
                      <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-bounce delay-500"></div>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    </div>
                    <div className="p-5 relative z-10">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/30 text-pink-400 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm">
                          Lazer
                        </span>
                        <span className="text-miun-text-secondary text-xs flex items-center gap-1">
                          <span className="w-1 h-1 bg-pink-500 rounded-full"></span>
                          São Paulo
                        </span>
                      </div>
                      <h4 className="font-bold text-white mb-3 text-lg group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                        Game Arena VIP
                      </h4>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <Heart className="w-4 h-4 text-pink-500 fill-current animate-pulse" />
                            <div className="absolute inset-0 w-4 h-4 text-pink-500 opacity-30 animate-ping"></div>
                          </div>
                          <span className="text-sm font-semibold text-white">892</span>
                        </div>
                        <div className="text-xs text-pink-400 font-medium">
                          Diversão garantida
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 3 - Mercados */}
                  <div className="w-80 flex-shrink-0 relative bg-gradient-to-br from-miun-card/90 to-miun-card/60 backdrop-blur-xl rounded-2xl overflow-hidden carousel-card group cursor-pointer shadow-2xl transition-all duration-300" style={{"--border-color": "#3B82F6"} as React.CSSProperties}>
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="absolute top-4 left-4 w-2 h-2 bg-blue-500/60 rounded-full animate-pulse"></div>
                    <div className="absolute bottom-6 right-6 w-1 h-1 bg-cyan-500/60 rounded-full animate-pulse delay-300"></div>
                    <div className="absolute top-3 right-3 z-20">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-600 flex items-center justify-center shadow-lg animate-pulse">
                          <span className="text-white text-sm font-bold">🛒</span>
                        </div>
                        <div className="absolute inset-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 animate-ping opacity-30"></div>
                      </div>
                    </div>
                    <div className="aspect-[4/3] relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 via-cyan-500/20 to-blue-600/30"></div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                      <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white/40 rounded-full animate-bounce delay-100"></div>
                      <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-bounce delay-500"></div>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    </div>
                    <div className="p-5 relative z-10">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 text-blue-400 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm">
                          Mercados
                        </span>
                        <span className="text-miun-text-secondary text-xs flex items-center gap-1">
                          <span className="w-1 h-1 bg-blue-500 rounded-full"></span>
                          São Paulo
                        </span>
                      </div>
                      <h4 className="font-bold text-white mb-3 text-lg group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                        Super Premium
                      </h4>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <Heart className="w-4 h-4 text-pink-500 fill-current animate-pulse" />
                            <div className="absolute inset-0 w-4 h-4 text-pink-500 opacity-30 animate-ping"></div>
                          </div>
                          <span className="text-sm font-semibold text-white">2.1k</span>
                        </div>
                        <div className="text-xs text-blue-400 font-medium">
                          Qualidade premium
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 4 - Hotéis */}
                  <div className="w-80 flex-shrink-0 relative bg-gradient-to-br from-miun-card/90 to-miun-card/60 backdrop-blur-xl rounded-2xl overflow-hidden carousel-card group cursor-pointer shadow-2xl transition-all duration-300" style={{"--border-color": "#8B5CF6"} as React.CSSProperties}>
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="absolute top-4 left-4 w-2 h-2 bg-purple-500/60 rounded-full animate-pulse"></div>
                    <div className="absolute bottom-6 right-6 w-1 h-1 bg-indigo-500/60 rounded-full animate-pulse delay-300"></div>
                    <div className="absolute top-3 right-3 z-20">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg animate-pulse">
                          <span className="text-white text-sm font-bold">🏨</span>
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
                          Hotéis
                        </span>
                        <span className="text-miun-text-secondary text-xs flex items-center gap-1">
                          <span className="w-1 h-1 bg-purple-500 rounded-full"></span>
                          São Paulo
                        </span>
                      </div>
                      <h4 className="font-bold text-white mb-3 text-lg group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                        Resort Luxo
                      </h4>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <Heart className="w-4 h-4 text-pink-500 fill-current animate-pulse" />
                            <div className="absolute inset-0 w-4 h-4 text-pink-500 opacity-30 animate-ping"></div>
                          </div>
                          <span className="text-sm font-semibold text-white">1.8k</span>
                        </div>
                        <div className="text-xs text-purple-400 font-medium">
                          Estadia perfeita
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 5 - Saúde */}
                  <div className="w-80 flex-shrink-0 relative bg-gradient-to-br from-miun-card/90 to-miun-card/60 backdrop-blur-xl rounded-2xl overflow-hidden carousel-card group cursor-pointer shadow-2xl transition-all duration-300" style={{"--border-color": "#10B981"} as React.CSSProperties}>
                    <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="absolute top-4 left-4 w-2 h-2 bg-green-500/60 rounded-full animate-pulse"></div>
                    <div className="absolute bottom-6 right-6 w-1 h-1 bg-emerald-500/60 rounded-full animate-pulse delay-300"></div>
                    <div className="absolute top-3 right-3 z-20">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 via-emerald-500 to-green-600 flex items-center justify-center shadow-lg animate-pulse">
                          <span className="text-white text-sm font-bold">💚</span>
                        </div>
                        <div className="absolute inset-0 w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 animate-ping opacity-30"></div>
                      </div>
                    </div>
                    <div className="aspect-[4/3] relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-green-500/30 via-emerald-500/20 to-green-600/30"></div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                      <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white/40 rounded-full animate-bounce delay-100"></div>
                      <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-bounce delay-500"></div>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    </div>
                    <div className="p-5 relative z-10">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 text-green-400 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm">
                          Saúde
                        </span>
                        <span className="text-miun-text-secondary text-xs flex items-center gap-1">
                          <span className="w-1 h-1 bg-green-500 rounded-full"></span>
                          São Paulo
                        </span>
                      </div>
                      <h4 className="font-bold text-white mb-3 text-lg group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                        Spa Wellness
                      </h4>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <Heart className="w-4 h-4 text-pink-500 fill-current animate-pulse" />
                            <div className="absolute inset-0 w-4 h-4 text-pink-500 opacity-30 animate-ping"></div>
                          </div>
                          <span className="text-sm font-semibold text-white">1.5k</span>
                        </div>
                        <div className="text-xs text-green-400 font-medium">
                          Bem-estar total
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Debug info */}
      {process.env.NODE_ENV === 'development' && (
        <div className="max-w-7xl mx-auto px-4 py-4 text-xs text-gray-400">
          Debug: nearbyBusinesses.length = {nearbyBusinesses.length}, userLocationData = {JSON.stringify(userLocationData)}
        </div>
      )}

      {/* Ao Seu Redor Section */}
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

      {/* Principais Destaques Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-bold gradient-text mb-2">Principais Destaques</h3>
              <p className="text-miun-text-secondary">Negócios em destaque na sua região</p>
            </div>
            <button className="text-orange-500 hover:text-orange-400 font-medium text-sm transition-all duration-200 hover:underline flex items-center gap-1">
              Ver todos
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Business Card 1 */}
            <div className="group relative bg-gradient-to-br from-miun-card/90 to-miun-card/60 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl hover:shadow-orange-500/10 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Image */}
              <div className="aspect-[4/3] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 via-pink-500/10 to-orange-600/20"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute top-4 right-4 z-20">
                  <button className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-orange-500/20 transition-colors duration-200">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                  </button>
                </div>
                
                {/* Subcategory Badge */}
                <div className="absolute top-4 left-4 z-20">
                  <span className="px-3 py-1 rounded-full bg-orange-500/90 backdrop-blur-sm text-white text-xs font-medium">
                    Restaurantes
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 relative z-10">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-bold text-white text-xl group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Osteria del Mare
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-sm font-medium">4.8</span>
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-sm mb-4 line-clamp-2">
                  Culinária italiana autêntica com frutos do mar frescos, ambiente romântico e vista panorâmica da cidade.
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-miun-text-secondary text-sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    <span>Jardins, SP</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-miun-text-secondary text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      <span>142</span>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-green-500/20 text-green-400 text-xs font-medium">
                      $$$$
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Business Card 2 */}
            <div className="group relative bg-gradient-to-br from-miun-card/90 to-miun-card/60 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl hover:shadow-pink-500/10 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Image */}
              <div className="aspect-[4/3] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 via-purple-500/10 to-pink-600/20"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute top-4 right-4 z-20">
                  <button className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-pink-500/20 transition-colors duration-200">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                  </button>
                </div>
                
                {/* Subcategory Badge */}
                <div className="absolute top-4 left-4 z-20">
                  <span className="px-3 py-1 rounded-full bg-pink-500/90 backdrop-blur-sm text-white text-xs font-medium">
                    Casas Noturnas
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 relative z-10">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-bold text-white text-xl group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Club Elevation
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-sm font-medium">4.6</span>
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-sm mb-4 line-clamp-2">
                  Casa noturna premium com DJs internacionais, drinks exclusivos e ambiente sofisticado para noites inesquecíveis.
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-miun-text-secondary text-sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    <span>Vila Madalena, SP</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-miun-text-secondary text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      <span>89</span>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 text-xs font-medium">
                      $$$
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Business Card 3 */}
            <div className="group relative bg-gradient-to-br from-miun-card/90 to-miun-card/60 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Image */}
              <div className="aspect-[4/3] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-cyan-500/10 to-blue-600/20"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute top-4 right-4 z-20">
                  <button className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-blue-500/20 transition-colors duration-200">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                  </button>
                </div>
                
                {/* Subcategory Badge */}
                <div className="absolute top-4 left-4 z-20">
                  <span className="px-3 py-1 rounded-full bg-blue-500/90 backdrop-blur-sm text-white text-xs font-medium">
                    Clínicas
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 relative z-10">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-bold text-white text-xl group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Clínica Vitalis
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-sm font-medium">4.9</span>
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-sm mb-4 line-clamp-2">
                  Centro médico premium com especialistas renomados, tecnologia de ponta e atendimento humanizado.
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-miun-text-secondary text-sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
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
          </div>
        </div>
      </section>

      {/* Ao Seu Redor Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-3xl font-bold gradient-text mb-2">Ao Seu Redor</h3>
              <p className="text-miun-text-secondary">Negócios locais próximos de você</p>
            </div>
            <button className="text-orange-500 hover:text-orange-400 font-medium text-sm transition-all duration-200 hover:underline flex items-center gap-1">
              Ver todos
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Local Business Card 1 */}
            <div className="group relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl overflow-hidden border border-miun-border/50 hover:border-orange-500/30 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/3 to-blue-500/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Simple Image Placeholder */}
              <div className="aspect-[4/3] relative overflow-hidden bg-gradient-to-br from-gray-700/20 to-gray-800/20">
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                <div className="absolute top-3 right-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium border border-green-500/30">
                    Básico
                  </span>
                </div>
                
                {/* Category Badge */}
                <div className="absolute top-3 left-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-blue-500/80 backdrop-blur-sm text-white text-xs font-medium">
                    Padaria
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 relative z-10">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-white text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Padaria do Bairro
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-xs font-medium">4.2</span>
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-xs mb-3 line-clamp-2">
                  Pães frescos, doces caseiros e café especial do bairro há 15 anos.
                </p>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-miun-text-secondary">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    <span>200m</span>
                  </div>
                  <span className="px-2 py-1 rounded-lg bg-green-500/20 text-green-400 font-medium">
                    $
                  </span>
                </div>
              </div>
            </div>

            {/* Local Business Card 2 */}
            <div className="group relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl overflow-hidden border border-miun-border/50 hover:border-orange-500/30 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/3 to-yellow-500/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="aspect-[4/3] relative overflow-hidden bg-gradient-to-br from-gray-700/20 to-gray-800/20">
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                <div className="absolute top-3 right-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium border border-green-500/30">
                    Básico
                  </span>
                </div>
                
                <div className="absolute top-3 left-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-orange-500/80 backdrop-blur-sm text-white text-xs font-medium">
                    Farmácia
                  </span>
                </div>
              </div>

              <div className="p-4 relative z-10">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-white text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Farmácia Central
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-xs font-medium">4.0</span>
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-xs mb-3 line-clamp-2">
                  Medicamentos, manipulados e produtos de higiene com atendimento familiar.
                </p>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-miun-text-secondary">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 616 0z"/>
                    </svg>
                    <span>350m</span>
                  </div>
                  <span className="px-2 py-1 rounded-lg bg-green-500/20 text-green-400 font-medium">
                    $
                  </span>
                </div>
              </div>
            </div>

            {/* Local Business Card 3 */}
            <div className="group relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl overflow-hidden border border-miun-border/50 hover:border-orange-500/30 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/3 to-pink-500/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="aspect-[4/3] relative overflow-hidden bg-gradient-to-br from-gray-700/20 to-gray-800/20">
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                <div className="absolute top-3 right-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium border border-green-500/30">
                    Básico
                  </span>
                </div>
                
                <div className="absolute top-3 left-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-purple-500/80 backdrop-blur-sm text-white text-xs font-medium">
                    Salão
                  </span>
                </div>
              </div>

              <div className="p-4 relative z-10">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-white text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Salão Bella Vita
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-xs font-medium">4.5</span>
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-xs mb-3 line-clamp-2">
                  Cortes modernos, coloração e tratamentos com produtos de qualidade.
                </p>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-miun-text-secondary">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    <span>150m</span>
                  </div>
                  <span className="px-2 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 font-medium">
                    $$
                  </span>
                </div>
              </div>
            </div>

            {/* Local Business Card 4 */}
            <div className="group relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl overflow-hidden border border-miun-border/50 hover:border-orange-500/30 transition-all duration-300 hover:transform hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/3 to-orange-500/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="aspect-[4/3] relative overflow-hidden bg-gradient-to-br from-gray-700/20 to-gray-800/20">
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                <div className="absolute top-3 right-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium border border-green-500/30">
                    Básico
                  </span>
                </div>
                
                <div className="absolute top-3 left-3 z-20">
                  <span className="px-2 py-1 rounded-full bg-red-500/80 backdrop-blur-sm text-white text-xs font-medium">
                    Mercado
                  </span>
                </div>
              </div>

              <div className="p-4 relative z-10">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-white text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300">
                    Mini Mercado Silva
                  </h4>
                  <div className="flex items-center gap-1 text-orange-400">
                    <span className="text-xs font-medium">3.8</span>
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>

                <p className="text-miun-text-secondary text-xs mb-3 line-clamp-2">
                  Produtos básicos, hortifruti fresco e atendimento personalizado.
                </p>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-miun-text-secondary">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 616 0z"/>
                    </svg>
                    <span>300m</span>
                  </div>
                  <span className="px-2 py-1 rounded-lg bg-green-500/20 text-green-400 font-medium">
                    $
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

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

