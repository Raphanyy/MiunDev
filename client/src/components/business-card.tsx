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
    <div className="business-card rounded-2xl overflow-hidden cursor-pointer" onClick={onClick}>
      {/* Image */}
      <div className="relative w-full h-48 bg-miun-border">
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
          <div className="w-full h-full bg-miun-border flex items-center justify-center">
            <span className="text-miun-text-secondary text-sm">Sem imagem</span>
          </div>
        )}
        
        {/* Proximity Badge */}
        {getProximityBadge(business.proximityScore) && (
          <div className="absolute top-3 left-3 z-20">
            {getProximityBadge(business.proximityScore)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h4 className="font-semibold text-lg text-white truncate flex-1">
            {business.name}
          </h4>
          <Button
            variant="ghost"
            size="icon"
            className="text-miun-text-secondary hover:text-orange-500 ml-2 flex-shrink-0"
            onClick={handleFavoriteClick}
          >
            <Heart
              className={`w-5 h-5 ${
                business.isFavorited ? 'fill-orange-500 text-orange-500' : ''
              }`}
            />
          </Button>
        </div>

        <div className="flex items-center text-miun-text-secondary text-sm mb-2">
          <span>{business.categoryName || 'Estabelecimento'}</span>
          {business.distance && (
            <>
              <span className="mx-2">•</span>
              <MapPin className="w-3 h-3 mr-1" />
              <span>{formatDistance(business.distance)}</span>
            </>
          )}
        </div>

        {/* Descrição do negócio */}
        <p className="text-miun-text-secondary text-sm mb-4 line-clamp-2">
          {business.description}
        </p>

        {/* Informações de endereço e contato */}
        <div className="space-y-2 mb-4">
          {business.address && (
            <div className="flex items-center text-xs text-miun-text-secondary">
              <MapPin className="w-3 h-3 mr-1" />
              <span className="truncate">{business.address}</span>
            </div>
          )}
          {business.phone && (
            <div className="text-xs text-miun-text-secondary">
              📞 {business.phone}
            </div>
          )}
          {business.workingHours && (
            <div className="text-xs text-miun-text-secondary">
              🕒 {business.workingHours}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Star className="w-4 h-4 text-orange-500 mr-1 fill-current" />
            <span className="text-sm text-white">
              {business.rating ? Number(business.rating).toFixed(1) : '0.0'}
            </span>
            <span className="text-miun-text-secondary text-sm ml-1">
              ({business.reviewCount || 0})
            </span>
          </div>
          <div className="flex items-center gap-2">
            {business.priceRange && (
              <span className="text-orange-500 font-medium text-sm">
                {business.priceRange}
              </span>
            )}
            {business.isVerified && (
              <span className="text-blue-400 text-sm">✓ Verificado</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
