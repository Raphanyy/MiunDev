import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Heart } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { BusinessCard } from '@/components/business-card';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Business } from '@shared/schema';

export default function Favorites() {
  const [, setLocation] = useLocation();

  // Smooth scroll effect when component mounts
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  // Fetch user's favorite businesses
  const { data: favoriteBusinesses = [], isLoading } = useQuery<(Business & { categoryName?: string; distance?: number; isFavorited: boolean })[]>({
    queryKey: ['/api/favorites'],
  });

  const handleBusinessClick = (businessId: number) => {
    setLocation(`/app/business/${businessId}`);
  };

  const handleToggleFavorite = (businessId: number) => {
    // Implementar remoção de favorito com API individual
    console.log('Remove favorite for business:', businessId);
  };

  return (
    <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
      <Navbar />

      {/* Header */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center mb-6">
            <Heart className="w-8 h-8 text-orange-500 mr-3" />
            <h2 className="text-3xl font-bold">Meus Favoritos</h2>
          </div>
          
          <p className="text-miun-text-secondary">
            Seus estabelecimentos favoritos salvos para fácil acesso.
          </p>
        </div>
      </section>

      {/* Favorites List */}
      <section className="px-4 sm:px-6 lg:px-8">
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
          ) : favoriteBusinesses.length > 0 ? (
            <>
              <div className="mb-6">
                <p className="text-miun-text-secondary">
                  {favoriteBusinesses.length} estabelecimento{favoriteBusinesses.length !== 1 ? 's' : ''} favorito{favoriteBusinesses.length !== 1 ? 's' : ''}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteBusinesses.map((business) => (
                  <BusinessCard
                    key={business.id}
                    business={business}
                    onClick={() => handleBusinessClick(business.id)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <Heart className="w-16 h-16 text-miun-text-secondary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-4">Nenhum favorito ainda</h3>
              <p className="text-miun-text-secondary mb-6 max-w-md mx-auto">
                Explore estabelecimentos e adicione-os aos seus favoritos para encontrá-los facilmente depois.
              </p>
              <Button
                onClick={() => setLocation('/app/search')}
                className="gradient-bg text-white hover:opacity-90"
              >
                Descobrir estabelecimentos
              </Button>
            </div>
          )}
        </div>
      </section>

      <Footer />
      <BottomNavigation />
    </div>
  );
}
