import { useState } from 'react';
import { Star, Heart, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Business } from '@shared/schema';

interface BusinessCardProps {
  business: Business & {
    distance?: number;
    isFavorited?: boolean;
    categoryName?: string;
  };
  onToggleFavorite?: (businessId: number) => void;
  onClick?: () => void;
}

export function BusinessCard({
  business,
  onToggleFavorite,
  onClick,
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

  return (
    <div className="business-card rounded-2xl overflow-hidden cursor-pointer" onClick={onClick}>
      {/* Image */}
      <div className="relative w-full h-48 bg-miun-border">
        {business.imageUrl && !imageError ? (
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

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Star className="w-4 h-4 text-orange-500 mr-1 fill-current" />
            <span className="text-sm text-white">
              {Number(business.rating).toFixed(1)}
            </span>
            <span className="text-miun-text-secondary text-sm ml-1">
              ({business.reviewCount})
            </span>
          </div>
          {business.priceRange && (
            <span className="text-orange-500 font-medium text-sm">
              {business.priceRange}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
