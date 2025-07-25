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
  Navigation,
  MessageCircle,
  Shield,
  Eye,
  Copy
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
    <div className="min-h-screen bg-miun-black text-white">
      {/* Premium Hero Section */}
      <div className="relative">
        <div className="relative w-full aspect-[16/10] md:aspect-[16/8] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"></div>
          <img
            src={businessDetails.photos[currentPhotoIndex]}
            alt={`${business?.name} - Foto ${currentPhotoIndex + 1}`}
            className="w-full h-full object-cover transition-all duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/api/placeholder/400/300?text=Imagem+Indisponível";
            }}
          />
          
          {/* Header Controls */}
          <div className="absolute top-6 left-6 right-6 flex justify-between z-20">
            <Button
              onClick={handleBack}
              variant="ghost"
              size="icon"
              className="bg-black/30 backdrop-blur-sm border-0 text-white hover:bg-black/50 rounded-full w-12 h-12"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            
            <div className="flex gap-3">
              <Button
                onClick={handleShare}
                variant="ghost"
                size="icon"
                className="bg-black/30 backdrop-blur-sm border-0 text-white hover:bg-black/50 rounded-full w-12 h-12"
              >
                <Share className="w-5 h-5" />
              </Button>
              <Button
                onClick={handleToggleFavorite}
                variant="ghost"
                size="icon"
                className="bg-black/30 backdrop-blur-sm border-0 text-white hover:bg-black/50 rounded-full w-12 h-12"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isFavorited ? 'fill-orange-500 text-orange-500' : ''
                  }`}
                />
              </Button>
            </div>
          </div>

          {/* Business Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
            <div className="space-y-4">
              {/* Name and Verification */}
              <div className="flex items-center gap-3">
                <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg">
                  {business?.name}
                </h1>
                {businessDetails.verified && (
                  <div className="flex items-center bg-gradient-to-r from-blue-500/30 to-cyan-500/30 backdrop-blur-sm px-3 py-1 rounded-full border border-blue-400/40">
                    <Shield className="w-4 h-4 text-blue-300 mr-1" />
                    <span className="text-blue-300 text-sm font-medium">Verificado</span>
                  </div>
                )}
              </div>

              {/* Category and Rating */}
              <div className="flex items-center gap-4 flex-wrap">
                {business?.categoryName && (
                  <div className="flex items-center bg-gradient-to-r from-[#FF5E3A]/30 to-[#FD2062]/30 backdrop-blur-sm px-3 py-1 rounded-full border border-orange-400/40">
                    <Building className="w-4 h-4 text-orange-300 mr-2" />
                    <span className="text-orange-300 text-sm font-medium">{business.categoryName}</span>
                  </div>
                )}
                
                <div className="flex items-center bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full">
                  <Star className="w-4 h-4 text-yellow-400 mr-1 fill-current" />
                  <span className="text-white text-sm font-medium">
                    {business?.rating ? Number(business.rating).toFixed(1) : '0.0'}
                  </span>
                  <span className="text-white/80 text-sm ml-1">
                    ({reviews.length} avaliações)
                  </span>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center text-white/90">
                <MapPin className="w-4 h-4 mr-2" />
                <span className="text-sm">
                  {business?.neighborhood && business?.state 
                    ? `${business.neighborhood}, ${business.state}`
                    : business?.address || 'Localização não informada'
                  }
                </span>
              </div>
            </div>
          </div>

          {/* Photo Navigation */}
          {businessDetails.photos.length > 1 && (
            <>
              <button
                onClick={prevPhoto}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 rounded-full w-10 h-10 flex items-center justify-center transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextPhoto}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 rounded-full w-10 h-10 flex items-center justify-center transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Photo Indicators */}
              <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 flex gap-2">
                {businessDetails.photos.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentPhotoIndex(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentPhotoIndex ? 'bg-white' : 'bg-white/40'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Compact Content Section */}
      <div className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Quick Actions */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button 
              onClick={handleGetDirections}
              className="bg-gradient-to-r from-miun-card/80 to-miun-card/40 border border-miun-border/50 hover:border-orange-500/30 text-white backdrop-blur-xl flex items-center justify-center gap-2 py-3"
            >
              <Navigation className="w-4 h-4" />
              <span className="text-sm">Direções</span>
            </Button>
            
            {business?.phone && (
              <Button 
                onClick={() => window.open(`tel:${business?.phone}`, '_self')}
                className="bg-gradient-to-r from-miun-card/80 to-miun-card/40 border border-miun-border/50 hover:border-green-500/30 text-white backdrop-blur-xl flex items-center justify-center gap-2 py-3"
              >
                <Phone className="w-4 h-4" />
                <span className="text-sm">Ligar</span>
              </Button>
            )}
            
            {businessDetails.instagram && (
              <Button 
                onClick={() => window.open(`https://instagram.com/${businessDetails.instagram}`, '_blank')}
                className="bg-gradient-to-r from-miun-card/80 to-miun-card/40 border border-miun-border/50 hover:border-pink-500/30 text-white backdrop-blur-xl flex items-center justify-center gap-2 py-3"
              >
                <Instagram className="w-4 h-4" />
                <span className="text-sm">Instagram</span>
              </Button>
            )}
            
            <Button 
              onClick={handleShare}
              className="bg-gradient-to-r from-miun-card/80 to-miun-card/40 border border-miun-border/50 hover:border-blue-500/30 text-white backdrop-blur-xl flex items-center justify-center gap-2 py-3"
            >
              <Share className="w-4 h-4" />
              <span className="text-sm">Compartilhar</span>
            </Button>
          </div>

          {/* Description */}
          {business?.description && (
            <div className="bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl p-6 border border-miun-border/50">
              <h3 className="text-lg font-semibold mb-3 gradient-text">Sobre o estabelecimento</h3>
              <p className="text-miun-text-secondary leading-relaxed">
                {business.description}
              </p>
            </div>
          )}

          {/* Compact Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Contact & Hours */}
            <div className="bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl p-6 border border-miun-border/50">
              <h3 className="text-lg font-semibold mb-4 gradient-text">Contato & Horário</h3>
              <div className="space-y-3">
                
                {business?.phone && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                      <Phone className="w-4 h-4 text-green-400" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{business.phone}</p>
                      <p className="text-miun-text-secondary text-xs">Telefone</p>
                    </div>
                  </div>
                )}

                {businessDetails.email && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                      <Mail className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{businessDetails.email}</p>
                      <p className="text-miun-text-secondary text-xs">E-mail</p>
                    </div>
                  </div>
                )}

                {businessDetails.workingHours && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
                      <Clock className="w-4 h-4 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{businessDetails.workingHours}</p>
                      <p className="text-miun-text-secondary text-xs">Horário de funcionamento</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Location & Price */}
            <div className="bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl rounded-xl p-6 border border-miun-border/50">
              <h3 className="text-lg font-semibold mb-4 gradient-text">Localização & Preço</h3>
              <div className="space-y-3">
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">
                      {businessDetails.detailedAddress || 'Endereço não informado'}
                    </p>
                    <p className="text-miun-text-secondary text-xs">Endereço completo</p>
                  </div>
                </div>

                {businessDetails.priceRange && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                      <DollarSign className="w-4 h-4 text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{businessDetails.priceRange}</p>
                      <p className="text-miun-text-secondary text-xs">Faixa de preço</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                    <Eye className="w-4 h-4 text-red-400" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{reviews.length} pessoas avaliaram</p>
                    <p className="text-miun-text-secondary text-xs">Engajamento</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}