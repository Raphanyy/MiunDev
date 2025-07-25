import { useState } from 'react';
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
  Instagram,
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Check,
  Calendar,
  DollarSign,
  User,
  Mail,
  Building,
  Camera,
  Navigation
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useLocation } from 'wouter';
import { Business, Review } from '@shared/schema';

export default function BusinessDetails() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const businessId = parseInt(params.id as string);
  
  const [isFavorited, setIsFavorited] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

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

  // Usar dados reais do negócio do banco de dados
  const businessDetails = {
    photos: business?.photos && business.photos.length > 0 ? business.photos : ["/api/placeholder/400/300?text=Sem+Foto"],
    instagram: business?.instagram || null,
    email: business?.email || null,
    workingHours: business?.workingHours || null,
    priceRange: business?.priceRange || null,
    verified: business?.isVerified || false,
    detailedAddress: business?.address || null,
    description: business?.description || "Sem descrição disponível"
  };

  const handleBack = () => {
    window.history.back();
  };

  const handleToggleFavorite = () => {
    setIsFavorited(!isFavorited);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: business?.name,
        text: business?.description,
        url: window.location.href,
      });
    } else {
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

  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => 
      prev === businessDetails.photos.length - 1 ? 0 : prev + 1
    );
  };

  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => 
      prev === 0 ? businessDetails.photos.length - 1 : prev - 1
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
        <Navbar />
        <div className="animate-pulse">
          <div className="w-full h-80 bg-miun-border" />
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

      {/* Photo Gallery Hero */}
      <div className="relative">
        <div className="relative w-full h-80 md:h-96 overflow-hidden">
          <img
            src={businessDetails.photos[currentPhotoIndex]}
            alt={`${business?.name} - Foto ${currentPhotoIndex + 1}`}
            className="w-full h-full object-cover transition-all duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/api/placeholder/400/300?text=Imagem+Indisponível";
            }}
          />
          
          {/* Photo Navigation */}
          <div className="absolute inset-y-0 left-4 flex items-center">
            <Button
              onClick={prevPhoto}
              variant="secondary"
              size="icon"
              className="bg-black/50 border-0 text-white hover:bg-black/70"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </div>
          <div className="absolute inset-y-0 right-4 flex items-center">
            <Button
              onClick={nextPhoto}
              variant="secondary"
              size="icon"
              className="bg-black/50 border-0 text-white hover:bg-black/70"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          {/* Photo Indicators */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
            {businessDetails.photos.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPhotoIndex(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentPhotoIndex ? 'bg-white' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
        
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
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header Section */}
          <div>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl md:text-4xl font-bold">{business?.name || 'Restaurante Villa'}</h1>
                  {businessDetails.verified && (
                    <div className="flex items-center bg-blue-500/20 px-2 py-1 rounded-full">
                      <Award className="w-4 h-4 text-blue-400 mr-1" />
                      <span className="text-blue-400 text-xs font-medium">Verificado</span>
                    </div>
                  )}
                </div>
                
                {/* Category */}
                {business?.categoryName && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge 
                      variant="secondary" 
                      className="bg-gradient-to-r from-orange-500/20 to-pink-500/20 text-orange-400 border border-orange-500/30"
                    >
                      🏪 {business.categoryName}
                    </Badge>
                  </div>
                )}

                <div className="flex items-center text-miun-text-secondary mb-2">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{business?.neighborhood || business?.city || business?.address || 'Localização não informada'}</span>
                  {business?.distance && (
                    <>
                      <span className="mx-2">•</span>
                      <span>{formatDistance(business.distance)}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Price Range */}
              {businessDetails.priceRange && (
                <Badge variant="secondary" className="bg-green-500/20 text-green-400 border border-green-500/30 text-lg px-3 py-2">
                  {businessDetails.priceRange}
                </Badge>
              )}
            </div>

            {/* Rating & Working Hours */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center bg-miun-card/50 rounded-lg p-4 border border-miun-border">
                <Star className="w-6 h-6 text-orange-500 fill-current mr-2" />
                <div>
                  <span className="text-xl font-bold mr-2">
                    {Number(business?.rating || 4.8).toFixed(1)}
                  </span>
                  <span className="text-miun-text-secondary">
                    ({business?.reviewCount || 156} avaliações)
                  </span>
                </div>
              </div>

              {businessDetails.workingHours && (
                <div className="flex items-center bg-miun-card/50 rounded-lg p-4 border border-miun-border">
                  <Clock className="w-6 h-6 text-green-500 mr-2" />
                  <div>
                    <div className="text-green-400 font-semibold">Horário de funcionamento</div>
                    <div className="text-sm text-miun-text-secondary">{businessDetails.workingHours}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="bg-miun-card/30 rounded-lg p-6 border border-miun-border">
              <p className="text-miun-text-secondary leading-relaxed">
                {business?.description || businessDetails.description}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button
              onClick={handleGetDirections}
              className="gradient-bg text-white hover:opacity-90 h-12"
            >
              <Navigation className="w-4 h-4 mr-2" />
              Rotas
            </Button>
            {business?.phone && (
              <Button
                onClick={() => window.open(`tel:${business.phone}`)}
                variant="outline"
                className="border-miun-border text-miun-text-secondary hover:text-white h-12"
              >
                <Phone className="w-4 h-4 mr-2" />
                Ligar
              </Button>
            )}
            {businessDetails.instagram && (
              <Button
                onClick={() => window.open(`https://instagram.com/${businessDetails.instagram.replace('@', '')}`)}
                variant="outline"
                className="border-miun-border text-miun-text-secondary hover:text-white h-12"
              >
                <Instagram className="w-4 h-4 mr-2" />
                Instagram
              </Button>
            )}
            <Button
              variant="outline"
              className="border-miun-border text-miun-text-secondary hover:text-white h-12"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Reservar
            </Button>
          </div>

          {/* Detailed Information Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contact Information */}
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Phone className="w-5 h-5 mr-2 text-orange-500" />
                  Informações de Contato
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {businessDetails.detailedAddress && (
                  <div className="flex items-start">
                    <MapPin className="w-5 h-5 text-orange-500 mr-3 mt-0.5" />
                    <div>
                      <div className="text-white font-medium mb-1">Endereço</div>
                      <div className="text-miun-text-secondary text-sm">{businessDetails.detailedAddress}</div>
                    </div>
                  </div>
                )}
                
                {business?.phone && (
                  <div className="flex items-center">
                    <Phone className="w-5 h-5 text-orange-500 mr-3" />
                    <div>
                      <div className="text-white font-medium">Telefone</div>
                      <a href={`tel:${business.phone}`} className="text-orange-400 hover:underline">
                        {business.phone}
                      </a>
                    </div>
                  </div>
                )}

                {businessDetails.email && (
                  <div className="flex items-center">
                    <Mail className="w-5 h-5 text-orange-500 mr-3" />
                    <div>
                      <div className="text-white font-medium">E-mail</div>
                      <a href={`mailto:${businessDetails.email}`} className="text-orange-400 hover:underline">
                        {businessDetails.email}
                      </a>
                    </div>
                  </div>
                )}

                {businessDetails.instagram && (
                  <div className="flex items-center">
                    <Instagram className="w-5 h-5 text-orange-500 mr-3" />
                    <div>
                      <div className="text-white font-medium">Instagram</div>
                      <a 
                        href={`https://instagram.com/${businessDetails.instagram.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-orange-400 hover:underline flex items-center"
                      >
                        {businessDetails.instagram}
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </a>
                    </div>
                  </div>
                )}

                {business?.website && (
                  <div className="flex items-center">
                    <Globe className="w-5 h-5 text-orange-500 mr-3" />
                    <div>
                      <div className="text-white font-medium">Website</div>
                      <a 
                        href={business.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-orange-400 hover:underline flex items-center"
                      >
                        {business.website}
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </a>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Business Info */}
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Building className="w-5 h-5 mr-2 text-miun-pink" />
                  Informações do Estabelecimento
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {business?.isVerified && (
                  <div className="flex items-center">
                    <Award className="w-5 h-5 text-blue-400 mr-3" />
                    <div>
                      <div className="text-white font-medium">Status</div>
                      <div className="text-blue-400">Estabelecimento Verificado</div>
                    </div>
                  </div>
                )}

                <div className="flex items-center">
                  <Building className="w-5 h-5 text-miun-pink mr-3" />
                  <div>
                    <div className="text-white font-medium">CNPJ</div>
                    <div className="text-miun-text-secondary">{businessDetails.cnpj}</div>
                  </div>
                </div>

                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-miun-pink mr-3" />
                  <div>
                    <div className="text-white font-medium">Horário de Funcionamento</div>
                    <div className="text-miun-text-secondary text-sm">{businessDetails.workingHours}</div>
                  </div>
                </div>

                <div className="flex items-center">
                  <DollarSign className="w-5 h-5 text-miun-pink mr-3" />
                  <div>
                    <div className="text-white font-medium">Faixa de Preço</div>
                    <div className="text-green-400 font-medium">{businessDetails.priceRange}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Reviews Section */}
          <Card className="bg-miun-card border-miun-border">
            <CardHeader>
              <CardTitle className="text-white">Avaliações dos Clientes</CardTitle>
            </CardHeader>
            <CardContent>
              {reviews.length > 0 ? (
                <div className="space-y-6">
                  {(showAllReviews ? reviews : reviews.slice(0, 3)).map((review) => (
                    <div key={review.id} className="border-b border-miun-border pb-6 last:border-b-0">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                            {(review.userName || 'U')[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-white">{review.userName || 'Usuário Anônimo'}</div>
                            <div className="text-sm text-miun-text-secondary">Há 2 dias</div>
                          </div>
                        </div>
                        <div className="flex items-center bg-orange-500/20 px-2 py-1 rounded-full">
                          <Star className="w-4 h-4 text-orange-500 fill-current mr-1" />
                          <span className="text-orange-500 font-medium">{review.rating}</span>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-miun-text-secondary leading-relaxed">{review.comment}</p>
                      )}
                    </div>
                  ))}
                  
                  {reviews.length > 3 && (
                    <Button
                      onClick={() => setShowAllReviews(!showAllReviews)}
                      variant="outline"
                      className="w-full border-miun-border"
                    >
                      {showAllReviews ? 'Ver menos avaliações' : `Ver todas as ${reviews.length} avaliações`}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Star className="w-12 h-12 text-miun-text-secondary mx-auto mb-4" />
                  <h3 className="text-white font-medium mb-2">Nenhuma avaliação ainda</h3>
                  <p className="text-miun-text-secondary">Seja o primeiro a avaliar este estabelecimento!</p>
                </div>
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