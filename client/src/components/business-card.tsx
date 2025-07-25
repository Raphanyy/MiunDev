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
      return <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium border border-green-500/30">Mesmo bairro</span>;
    } else if (score >= 50) {
      return <span className="px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-medium border border-yellow-500/30">Mesma cidade</span>;
    } else if (score >= 10) {
      return <span className="px-2 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-medium border border-orange-500/30">Mesmo estado</span>;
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
          <div className="absolute top-3 left-3 z-20">
            {getProximityBadge(business.proximityScore)}
          </div>
        )}

        {/* Verified Badge */}
        {business.isVerified && (
          <div className="absolute top-3 right-3 z-20">
            <span className="px-2 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-medium border border-blue-500/30">
              ✓ Verificado
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 relative z-10">
        <div className="flex items-start justify-between mb-2">
          <h4 className="font-semibold text-white text-base group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#FF5E3A] group-hover:to-[#FD2062] group-hover:bg-clip-text transition-all duration-300 truncate flex-1">
            {business.name}
          </h4>
          <div className="flex items-center gap-1 text-orange-400 ml-2">
            <span className="text-xs font-medium">
              {business.rating ? Number(business.rating).toFixed(1) : '0.0'}
            </span>
            <Star className="w-3 h-3 fill-current" />
          </div>
        </div>

        {/* Category and Location Badge */}
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2 py-1 rounded-lg bg-gray-500/20 text-gray-300 text-xs font-medium">
            {business.categoryName || 'Estabelecimento'}
          </span>
          {business.distance && (
            <div className="flex items-center gap-1 text-miun-text-secondary text-xs">
              <MapPin className="w-3 h-3" />
              <span>{formatDistance(business.distance)}</span>
            </div>
          )}
        </div>

        {/* Descrição do negócio */}
        <p className="text-miun-text-secondary text-xs mb-3 line-clamp-2">
          {business.description}
        </p>

        {/* Informações de endereço e contato */}
        <div className="space-y-1 mb-3">
          {business.address && (
            <div className="flex items-center text-xs text-miun-text-secondary">
              <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
              <span className="truncate">{business.address}</span>
            </div>
          )}
          {business.phone && (
            <div className="flex items-center text-xs text-miun-text-secondary">
              <svg className="w-3 h-3 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
              </svg>
              <span>{business.phone}</span>
            </div>
          )}
          {business.workingHours && (
            <div className="flex items-center text-xs text-miun-text-secondary">
              <svg className="w-3 h-3 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>{business.workingHours}</span>
            </div>
          )}
        </div>

        {/* Bottom Info */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-miun-text-secondary">
            <span>({business.reviewCount || 0} avaliações)</span>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="w-6 h-6 text-miun-text-secondary hover:text-orange-500 p-0"
              onClick={handleFavoriteClick}
            >
              <Heart
                className={`w-4 h-4 ${
                  business.isFavorited ? 'fill-orange-500 text-orange-500' : ''
                }`}
              />
            </Button>
            {business.priceRange && (
              <span className="px-2 py-1 rounded-lg bg-orange-500/20 text-orange-400 text-xs font-medium">
                {business.priceRange}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
