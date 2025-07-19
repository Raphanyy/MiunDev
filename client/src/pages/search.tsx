import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { Footer } from '@/components/footer';
import { SearchBar } from '@/components/search-bar';
import { BusinessCard } from '@/components/business-card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Business, Category, SearchHistory } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { Clock, Trash2 } from 'lucide-react';

export default function Search() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [priceRange, setPriceRange] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('distance');
  const [showHistory, setShowHistory] = useState(false);
  const queryClient = useQueryClient();

  // Smooth scroll effect when component mounts
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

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

  // Fetch search history individual do usuário
  const { data: searchHistory = [] } = useQuery<SearchHistory[]>({
    queryKey: ['/api/search-history'],
  });

  // Search businesses
  const { data: searchResults = [], isLoading } = useQuery<(Business & { categoryName?: string; distance?: number; isFavorited?: boolean })[]>({
    queryKey: ['/api/businesses/search', searchQuery, selectedCategory, priceRange, sortBy],
    enabled: searchQuery.length > 0 || selectedCategory.length > 0,
  });

  // Mutation para adicionar ao histórico de busca
  const addSearchMutation = useMutation({
    mutationFn: async (searchData: { query: string; category?: string; resultsCount: number }) => {
      return await apiRequest('POST', '/api/search-history', searchData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/search-history'] });
    },
  });

  // Mutation para limpar histórico
  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('DELETE', '/api/search-history');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/search-history'] });
    },
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setShowHistory(false);
    
    // Adicionar ao histórico se houver query
    if (query.trim()) {
      addSearchMutation.mutate({
        query: query.trim(),
        category: selectedCategory || undefined,
        resultsCount: searchResults.length,
      });
    }
  };

  const handleHistoryClick = (historyItem: SearchHistory) => {
    setSearchQuery(historyItem.query);
    if (historyItem.category) {
      setSelectedCategory(historyItem.category);
    }
    setShowHistory(false);
  };

  const handleClearHistory = () => {
    clearHistoryMutation.mutate();
  };

  const handleBusinessClick = (businessId: number) => {
    setLocation(`/business/${businessId}`);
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
  };

  return (
    <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
      <Navbar />

      {/* Search Header */}
      <div className="sticky top-0 z-10 bg-miun-black/95 backdrop-blur-sm border-b border-miun-gray-800">
        <div className="container mx-auto px-4 py-4">
          <div className="relative">
            <SearchBar 
              onSearch={handleSearch} 
              placeholder="Buscar negócios, serviços..."
              onFocus={() => setShowHistory(true)}
              value={searchQuery}
            />
            
            {/* Histórico de buscas */}
            {showHistory && searchHistory.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-miun-gray-900 rounded-xl border border-miun-gray-800 shadow-lg z-20">
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-miun-text-secondary flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Buscas recentes
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearHistory}
                      className="text-miun-text-muted hover:text-miun-orange h-8 px-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {searchHistory.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleHistoryClick(item)}
                        className="w-full text-left p-2 rounded-lg hover:bg-miun-gray-800 transition-colors"
                      >
                        <div className="text-sm text-white">{item.query}</div>
                        {item.category && (
                          <div className="text-xs text-miun-text-muted">{item.category}</div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <section className="py-6 px-4 sm:px-6 lg:px-8 border-b border-miun-gray-800">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap gap-4">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48 bg-miun-card border-miun-border text-white">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas as categorias</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.slug}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={priceRange} onValueChange={setPriceRange}>
              <SelectTrigger className="w-48 bg-miun-card border-miun-border text-white">
                <SelectValue placeholder="Faixa de preço" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Qualquer preço</SelectItem>
                <SelectItem value="$">$ - Económico</SelectItem>
                <SelectItem value="$$">$$ - Moderado</SelectItem>
                <SelectItem value="$$$">$$$ - Caro</SelectItem>
                <SelectItem value="$$$$">$$$$ - Muito caro</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48 bg-miun-card border-miun-border text-white">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="distance">Distância</SelectItem>
                <SelectItem value="rating">Avaliação</SelectItem>
                <SelectItem value="name">Nome</SelectItem>
                <SelectItem value="price">Preço</SelectItem>
              </SelectContent>
            </Select>

            {(searchQuery || selectedCategory || priceRange || sortBy !== 'distance') && (
              <Button
                variant="outline"
                onClick={clearFilters}
                className="text-miun-text-secondary border-miun-border hover:bg-miun-card"
              >
                Limpar filtros
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {(searchQuery || selectedCategory) ? (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-2">
                  {searchQuery ? `Resultados para "${searchQuery}"` : 'Resultados da busca'}
                </h2>
                <p className="text-miun-text-secondary">
                  {isLoading ? 'Buscando...' : `${searchResults.length} negócios encontrados`}
                </p>
              </div>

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
              ) : (
                <div className="text-center py-12">
                  <p className="text-miun-text-secondary text-lg">
                    Nenhum negócio encontrado para sua busca.
                  </p>
                  <p className="text-miun-text-muted mt-2">
                    Tente ajustar os filtros ou use termos diferentes.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <h2 className="text-3xl font-bold mb-6">
                Encontre o que você procura
              </h2>
              <p className="text-miun-text-secondary text-lg mb-8">
                Use a barra de busca acima para encontrar negócios locais.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
                {categories.slice(0, 4).map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.slug)}
                    className="p-4 bg-miun-card border border-miun-border rounded-2xl hover:border-orange-500 transition-colors"
                  >
                    <div className="text-2xl mb-2">{category.icon}</div>
                    <div className="text-sm font-medium">{category.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
      <BottomNavigation />
    </div>
  );
}
