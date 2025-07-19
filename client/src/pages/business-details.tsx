import { useState, useEffect } from 'react';
import { useParams } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Globe,
  Star,
  Heart,
  Share,
  Clock,
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLocation } from 'wouter';
import { Business, Review } from '@shared/schema';

export default function BusinessDetails() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const businessId = parseInt(params.id as string);
  
  const [isFavorited, setIsFavorited] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);

  // Smooth scroll effect when component mounts
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  // Fetch business details
  const { data: business, isLoading } = useQuery<Business & { categoryName?: string; distance?: number }>({
    queryKey: ['/api/businesses', businessId],
    enabled: !isNaN(businessId),
  });

  // Fetch business reviews
  const { data: reviews = [] } = useQuery<(Review & { userName?: string })[]>({
    queryKey: ['/api/businesses', businessId, 'reviews'],
    enabled: !isNaN(businessId),
  });

  const handleBack = () => {
    window.history.back();
  };

  const handleToggleFavorite = () => {
    setIsFavorited(!isFavorited);
    // TODO: API call to toggle favorite
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: business?.name,
        text: business?.description,
        url: window.location.href,
      });
    } else {
      // Fallback to copy URL
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const handleGetDirections = () => {
    if (business?.latitude && business?.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${business.latitude},${business.longitude}`;
      window.open(url, '_blank');
    }
  };

  const formatDistance = (distance?: number) => {
    if (!distance) return '';
    return distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
        <Navbar />
        <div className="animate-pulse">
          <div className="w-full h-64 bg-miun-border" />
          <div className="p-6 space-y-4">
            <div className="h-8 bg-miun-border rounded" />
            <div className="h-4 bg-miun-border rounded w-2/3" />
            <div className="h-4 bg-miun-border rounded w-1/2" />
          </div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Estabelecimento não encontrado</h2>
          <Button onClick={handleBack} variant="outline">
            Voltar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
      <Navbar />

      {/* Hero Image */}
      <div className="relative">
        {business.imageUrl ? (
          <img
            src={business.imageUrl}
            alt={business.name}
            className="w-full h-64 md:h-80 object-cover"
          />
        ) : (
          <div className="w-full h-64 md:h-80 bg-miun-border flex items-center justify-center">
            <span className="text-miun-text-secondary">Sem imagem disponível</span>
          </div>
        )}
        
        {/* Header Controls */}
        <div className="absolute top-4 left-4 right-4 flex justify-between">
          <Button
            onClick={handleBack}
            variant="secondary"
            size="icon"
            className="bg-black/50 border-0 text-white hover:bg-black/70"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          <div className="flex gap-2">
            <Button
              onClick={handleShare}
              variant="secondary"
              size="icon"
              className="bg-black/50 border-0 text-white hover:bg-black/70"
            >
              <Share className="w-5 h-5" />
            </Button>
            <Button
              onClick={handleToggleFavorite}
              variant="secondary"
              size="icon"
              className="bg-black/50 border-0 text-white hover:bg-black/70"
            >
              <Heart
                className={`w-5 h-5 ${
                  isFavorited ? 'fill-orange-500 text-orange-500' : ''
                }`}
              />
            </Button>
          </div>
        </div>
      </div>

      {/* Business Info */}
      <div className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{business.name}</h1>
                <div className="flex items-center text-miun-text-secondary mb-2">
                  <span>{business.categoryName}</span>
                  {business.distance && (
                    <>
                      <span className="mx-2">•</span>
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{formatDistance(business.distance)}</span>
                    </>
                  )}
                </div>
              </div>
              {business.priceRange && (
                <Badge variant="secondary" className="bg-orange-500/20 text-orange-500">
                  {business.priceRange}
                </Badge>
              )}
            </div>

            {/* Rating */}
            <div className="flex items-center mb-4">
              <Star className="w-5 h-5 text-orange-500 fill-current mr-1" />
              <span className="text-lg font-semibold mr-2">
                {Number(business.rating).toFixed(1)}
              </span>
              <span className="text-miun-text-secondary">
                ({business.reviewCount} avaliações)
              </span>
            </div>

            {/* Description */}
            {business.description && (
              <p className="text-miun-text-secondary">{business.description}</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <Button
              onClick={handleGetDirections}
              className="gradient-bg text-white hover:opacity-90"
            >
              <MapPin className="w-4 h-4 mr-2" />
              Como chegar
            </Button>
            {business.phone && (
              <Button
                onClick={() => window.open(`tel:${business.phone}`)}
                variant="outline"
                className="border-miun-border text-miun-text-secondary hover:text-white"
              >
                <Phone className="w-4 h-4 mr-2" />
                Ligar
              </Button>
            )}
          </div>

          {/* Contact Info */}
          <Card className="bg-miun-card border-miun-border mb-8">
            <CardHeader>
              <CardTitle>Informações de Contato</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <MapPin className="w-5 h-5 text-orange-500 mr-3" />
                <span>{business.address}</span>
              </div>
              {business.phone && (
                <div className="flex items-center">
                  <Phone className="w-5 h-5 text-orange-500 mr-3" />
                  <span>{business.phone}</span>
                </div>
              )}
              {business.website && (
                <div className="flex items-center">
                  <Globe className="w-5 h-5 text-orange-500 mr-3" />
                  <a
                    href={business.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-500 hover:underline"
                  >
                    {business.website}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Reviews */}
          <Card className="bg-miun-card border-miun-border">
            <CardHeader>
              <CardTitle>Avaliações</CardTitle>
            </CardHeader>
            <CardContent>
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {(showAllReviews ? reviews : reviews.slice(0, 3)).map((review) => (
                    <div key={review.id} className="border-b border-miun-border pb-4 last:border-b-0">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{review.userName || 'Usuário'}</span>
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-orange-500 fill-current mr-1" />
                          <span>{review.rating}</span>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-miun-text-secondary">{review.comment}</p>
                      )}
                    </div>
                  ))}
                  
                  {reviews.length > 3 && !showAllReviews && (
                    <Button
                      onClick={() => setShowAllReviews(true)}
                      variant="ghost"
                      className="w-full text-orange-500 hover:text-orange-400"
                    >
                      Ver todas as avaliações
                    </Button>
                  )}
                </div>
              ) : (
                <p className="text-miun-text-secondary text-center py-4">
                  Nenhuma avaliação ainda.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Footer />
      <BottomNavigation />
    </div>
  );
}
