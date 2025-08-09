import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { Footer } from '@/components/footer';
import { SearchBar } from '@/components/search-bar';
import { BusinessCard } from '@/components/business-card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Business, Category } from '@shared/schema';

export default function Search() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('distance');
  const [preferredOnly, setPreferredOnly] = useState<boolean>(false);

  // Get URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const q = urlParams.get('q');
    const category = urlParams.get('category');
    
    if (q) setSearchQuery(q);
    if (category) setSelectedCategory(category);
  }, []);

  // Fetch categories for filter
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  // Search businesses
  const { data: searchResults = [], isLoading } = useQuery<(Business & { categoryName?: string; distance?: number; isFavorited?: boolean })[]>({
    queryKey: ['/api/businesses/search', searchQuery, selectedCategory, priceRange, sortBy, preferredOnly],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (selectedCategory && selectedCategory !== 'all') params.append('category', selectedCategory);
      if (priceRange && priceRange !== 'all') params.append('priceRange', priceRange);
      
      // Add user preference filtering
      if (preferredOnly) {
        const token = localStorage.getItem('auth_token');
        if (token) {
          try {
            const tokenPayload = JSON.parse(atob(token.split('.')[1]));
            params.append('userId', tokenPayload.userId.toString());
            params.append('preferredOnly', 'true');
          } catch (error) {
            console.error('Error parsing token:', error);
          }
        }
      }
      
      const url = params.toString() ? `/api/businesses/search?${params.toString()}` : '/api/businesses/search';
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch businesses');
      }
      return response.json();
    },
    enabled: searchQuery.length > 0 || (selectedCategory && selectedCategory !== 'all') || preferredOnly,
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleBusinessClick = (businessId: number) => {
    setLocation(`/app/business/${businessId}`);
  };

  const handleToggleFavorite = (businessId: number) => {
    // TODO: Implement favorite toggle API call
    console.log('Toggle favorite for business:', businessId);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setPriceRange('');
    setSortBy('distance');
    setPreferredOnly(false);
  };

  return (
    <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
      <Navbar />

      {/* Search Header */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-6 text-center">
            Encontre o que você procura
          </h2>
          
          <SearchBar
            onSearch={handleSearch}
            placeholder="Buscar estabelecimentos..."
          />
        </div>
      </section>

      {/* Filters */}
      <section className="py-4 px-4 sm:px-6 lg:px-8 border-b border-miun-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-4">
              {/* Category Filter */}
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48 bg-miun-card border-miun-border">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as categorias</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.slug}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Price Range Filter */}
              <Select value={priceRange} onValueChange={setPriceRange}>
                <SelectTrigger className="w-48 bg-miun-card border-miun-border">
                  <SelectValue placeholder="Faixa de preço" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Qualquer preço</SelectItem>
                  <SelectItem value="budget">Econômico (R$ 0-30)</SelectItem>
                  <SelectItem value="moderate">Moderado (R$ 30-80)</SelectItem>
                  <SelectItem value="expensive">Caro (R$ 80+)</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort Filter */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48 bg-miun-card border-miun-border">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="distance">Distância</SelectItem>
                  <SelectItem value="rating">Avaliação</SelectItem>
                  <SelectItem value="name">Nome</SelectItem>
                  <SelectItem value="price">Preço</SelectItem>
                </SelectContent>
              </Select>

              {/* User Preferences Filter */}
              {localStorage.getItem('auth_token') && (
                <div className="flex items-center space-x-2 bg-miun-card border border-miun-border rounded-lg px-4 py-2">
                  <Switch
                    id="preferred-only"
                    checked={preferredOnly}
                    onCheckedChange={setPreferredOnly}
                    className="data-[state=checked]:bg-orange-500"
                  />
                  <Label htmlFor="preferred-only" className="text-white text-sm cursor-pointer">
                    Apenas minhas preferências
                  </Label>
                </div>
              )}
            </div>

            {/* Clear Filters */}
            <Button
              variant="outline"
              onClick={clearFilters}
              className="border-miun-border text-miun-text-secondary hover:text-white"
            >
              Limpar filtros
            </Button>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-miun-card border border-miun-border rounded-2xl overflow-hidden animate-pulse"
                >
                  <div className="w-full h-48 bg-miun-border" />
                  <div className="p-6">
                    <div className="h-6 bg-miun-border rounded mb-2" />
                    <div className="h-4 bg-miun-border rounded mb-2 w-2/3" />
                    <div className="h-4 bg-miun-border rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : searchResults.length > 0 ? (
            <>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold">
                  {searchResults.length} resultados encontrados
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchResults.map((business) => (
                  <BusinessCard
                    key={business.id}
                    business={business}
                    onClick={() => handleBusinessClick(business.id)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            </>
          ) : (searchQuery || selectedCategory) ? (
            <div className="text-center py-12">
              <p className="text-miun-text-secondary text-lg mb-4">
                Nenhum resultado encontrado para sua busca.
              </p>
              <Button
                onClick={clearFilters}
                className="gradient-bg text-white hover:opacity-90"
              >
                Limpar filtros
              </Button>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-miun-text-secondary text-lg">
                Digite algo para começar a buscar estabelecimentos.
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
      <BottomNavigation />
    </div>
  );
}
