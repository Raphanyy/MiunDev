import { useState } from 'react';
import { Star, Heart, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Business } from '@shared/schema';

interface BusinessCardProps {
  business: Business & {
    distance?: number;
    isFavorited?: boolean;
    categoryName?: string;
    proximityScore?: number;
  };
  onToggleFavorite?: (businessId: number) => void;
  onClick?: () => void;
  showProximityBadge?: boolean;
}

export function BusinessCard({
  business,
  onToggleFavorite,
  onClick,
  showProximityBadge = false,
}: BusinessCardProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite?.(business.id);
  };

  const formatDistance = (distance?: number) => {
    if (!distance) return '';
    return distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`;
  };

  const getProximityBadge = (score?: number) => {
    if (!score || !showProximityBadge) return null;
    
    if (score >= 100) {
      return <span className="px-3 py-1 rounded-full bg-gradient-to-r from-green-500/30 to-emerald-500/30 text-green-300 text-xs font-medium border border-green-400/40 backdrop-blur-sm">Mesmo bairro</span>;
    } else if (score >= 50) {
      return <span className="px-3 py-1 rounded-full bg-gradient-to-r from-yellow-500/30 to-amber-500/30 text-yellow-300 text-xs font-medium border border-yellow-400/40 backdrop-blur-sm">Mesma cidade</span>;
    } else if (score >= 10) {
      return <span className="px-3 py-1 rounded-full bg-gradient-to-r from-orange-500/30 to-red-500/30 text-orange-300 text-xs font-medium border border-orange-400/40 backdrop-blur-sm">Mesmo estado</span>;
    }
    return null;
  };

  return (
    <div className="group relative bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl overflow-hidden border border-miun-border/50 hover:border-orange-500/30 transition-all duration-300 hover:transform hover:scale-[1.02] cursor-pointer" onClick={onClick}>
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/3 to-red-500/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      {/* Image */}
      <div className="relative w-full aspect-[4/3] bg-gradient-to-br from-gray-700/20 to-gray-800/20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
        
        {/* Mostrar primeira foto do array de fotos reais do negócio */}
        {business.photos && business.photos.length > 0 && !imageError ? (
          <>
            {imageLoading && (
              <div className="absolute inset-0 bg-miun-border animate-pulse" />
            )}
            <img
              src={business.photos[0]}
              alt={business.name}
              className="w-full h-full object-cover"
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageError(true);
                setImageLoading(false);
              }}
            />
          </>
        ) : business.imageUrl && !imageError ? (
          <>
            {imageLoading && (
              <div className="absolute inset-0 bg-miun-border animate-pulse" />
            )}
            <img
              src={business.imageUrl}
              alt={business.name}
              className="w-full h-full object-cover"
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageError(true);
                setImageLoading(false);
              }}
            />
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-700/40 to-gray-800/40 flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-2 rounded-lg bg-gray-600/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <span className="text-miun-text-secondary text-xs">Sem imagem</span>
            </div>
          </div>
        )}
        
        {/* Proximity Badge */}
        {getProximityBadge(business.proximityScore) && (
          <div className="absolute top-3 right-3 z-20">
            {getProximityBadge(business.proximityScore)}
          </div>
        )}

        {/* Verified Badge */}
        {business.isVerified && !getProximityBadge(business.proximityScore) && (
          <div className="absolute top-3 right-3 z-20">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-blue-500/30 to-cyan-500/30 text-blue-300 text-xs font-medium border border-blue-400/40 backdrop-blur-sm">
              ✓ Verificado
            </span>
          </div>
        )}
        
        {/* Verified Badge - quando há badge de proximidade */}
        {business.isVerified && getProximityBadge(business.proximityScore) && (
          <div className="absolute top-12 right-3 z-20">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-blue-500/30 to-cyan-500/30 text-blue-300 text-xs font-medium border border-blue-400/40 backdrop-blur-sm">
              ✓ Verificado
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 relative z-10">
        {/* Nome do Negócio */}
        <h4 className="font-semibold text-white text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300 mb-3 line-clamp-1">
          {business.name}
        </h4>

        {/* Categoria */}
        <div className="mb-3">
          <span className="px-2 py-1 rounded-lg bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-300 text-xs font-medium border border-orange-500/30">
            {business.categoryName || 'Estabelecimento'}
          </span>
        </div>

        {/* Avaliação Média */}
        <div className="flex items-center mb-3">
          <div className="flex items-center gap-1 text-orange-400">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-sm font-medium">
              {business.rating ? Number(business.rating).toFixed(1) : '0.0'}
            </span>
          </div>
          <span className="text-miun-text-secondary text-xs ml-2">
            • Avaliação média
          </span>
        </div>

        {/* Descrição */}
        <p className="text-miun-text-secondary text-sm mb-4 line-clamp-2 leading-relaxed">
          {business.description || 'Estabelecimento local com excelente atendimento e qualidade.'}
        </p>

        {/* Localização - Somente Bairro e Estado */}
        <div className="flex items-center mb-4">
          <MapPin className="w-4 h-4 text-miun-text-secondary mr-2 flex-shrink-0" />
          <span className="text-miun-text-secondary text-sm">
            {business.neighborhood && business.state 
              ? `${business.neighborhood}, ${business.state}`
              : business.address 
                ? business.address.split(',').slice(-2).join(',').trim()
                : 'Localização não informada'
            }
          </span>
        </div>

        {/* Rodapé: Favoritos e Faixa de Preço */}
        <div className="flex items-center justify-between">
          {/* Número de Favoritos */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 text-miun-text-secondary hover:text-orange-500 p-0 rounded-lg hover:bg-orange-500/10"
              onClick={handleFavoriteClick}
            >
              <Heart
                className={`w-4 h-4 ${
                  business.isFavorited ? 'fill-orange-500 text-orange-500' : ''
                }`}
              />
            </Button>
            <span className="text-miun-text-secondary text-xs">
              {business.reviewCount || 0} favoritos
            </span>
          </div>

          {/* Faixa de Preço */}
          <div className="flex items-center">
            {business.priceRange && (
              <span className="px-3 py-1 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-300 text-sm font-medium border border-green-500/30">
                {business.priceRange}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
