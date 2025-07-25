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
import { Business, Review, ReviewWithUser } from '@shared/schema';
import { ReviewForm } from '@/components/review-form';

export default function BusinessDetails() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const businessId = parseInt(params.id as string);
  
  const [isFavorited, setIsFavorited] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);

  // Fetch business details
  const { data: business, isLoading } = useQuery<Business & { categoryName?: string; distance?: number }>({
    queryKey: ['/api/businesses', businessId],
    enabled: !isNaN(businessId),
  });

  // Fetch business reviews
  const { data: reviews = [] } = useQuery<ReviewWithUser[]>({
    queryKey: [`/api/businesses/${businessId}/reviews`],
    enabled: !isNaN(businessId),
  });

  // Check if current user has already reviewed this business (using demo user ID = 1)
  const userReview = reviews.find(review => review.userId === 1);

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
        title: business?.name || 'Negócio',
        text: business?.description || 'Confira este negócio no Miun',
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
      {/* Header with Back Button */}
      <div className="flex items-center justify-between p-4 border-b border-miun-border/30">
        <Button
          onClick={handleBack}
          variant="ghost"
          size="icon"
          className="text-white hover:bg-miun-card/50 rounded-full"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <div className="flex gap-2">
          <Button
            onClick={handleShare}
            variant="ghost"
            size="icon"
            className="text-white hover:bg-miun-card/50 rounded-full"
          >
            <Share className="w-4 h-4" />
          </Button>
          <Button
            onClick={handleToggleFavorite}
            variant="ghost"
            size="icon"
            className="text-white hover:bg-miun-card/50 rounded-full"
          >
            <Heart
              className={`w-4 h-4 ${isFavorited ? 'fill-orange-500 text-orange-500' : ''}`}
            />
          </Button>
        </div>
      </div>

      {/* Compact Profile Content */}
      <div className="p-4 max-w-lg mx-auto">
        
        {/* Photo Section - Large Rectangular Display */}
        <div className="relative mb-6">
          {/* Large Photo Display */}
          <div className="relative w-full h-56 rounded-xl overflow-hidden bg-gradient-to-br from-miun-card/40 to-miun-card/20 backdrop-blur-sm border border-miun-border/30 mb-4">
            <img
              src={businessDetails.photos[currentPhotoIndex]}
              alt={business?.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/api/placeholder/400/192?text=Foto+do+Estabelecimento";
              }}
            />
            
            {/* Photo count indicator */}
            {businessDetails.photos.length > 1 && (
              <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm rounded-md px-2 py-1">
                <span className="text-white text-xs font-medium">
                  {currentPhotoIndex + 1}/{businessDetails.photos.length}
                </span>
              </div>
            )}

            {/* Photo Navigation Arrows */}
            {businessDetails.photos.length > 1 && (
              <>
                <button
                  onClick={prevPhoto}
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 rounded-full w-7 h-7 flex items-center justify-center transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextPhoto}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 rounded-full w-7 h-7 flex items-center justify-center transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Business Info Below Photo */}
          <div className="space-y-3">
            {/* Business Name and Badges */}
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-white">{business?.name}</h1>
            </div>
            
            <div className="flex items-center gap-2 flex-wrap">
              {business?.categoryName && (
                <span className="px-3 py-1 rounded-lg bg-gradient-to-r from-[#FF5E3A]/20 to-[#FD2062]/20 text-orange-300 text-sm font-medium border border-orange-500/30">
                  {business.categoryName}
                </span>
              )}
              {businessDetails.verified && (
                <span className="px-3 py-1 rounded-lg bg-blue-500/20 text-blue-300 text-sm font-medium border border-blue-400/30">
                  ✓ Verificado
                </span>
              )}
            </div>
            
            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                <span className="text-white text-lg font-semibold">
                  {business?.rating ? Number(business.rating).toFixed(1) : '0.0'}
                </span>
              </div>
              <span className="text-miun-text-secondary text-sm">
                ({reviews.length} avaliações)
              </span>
            </div>
            
            {/* Location */}
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-miun-text-secondary flex-shrink-0" />
              <span className="text-miun-text-secondary text-sm">
                {business?.neighborhood && business?.state 
                  ? `${business.neighborhood}, ${business.state}`
                  : business?.address || 'Localização não informada'
                }
              </span>
            </div>
          </div>
          
          {/* Photo Navigation Dots */}
          {businessDetails.photos.length > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              {businessDetails.photos.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentPhotoIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentPhotoIndex 
                      ? 'bg-gradient-to-r from-[#FF5E3A] to-[#FD2062] scale-125' 
                      : 'bg-miun-text-secondary/50 hover:bg-miun-text-secondary/80'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Description */}
        {business?.description && (
          <div className="mb-6 bg-gradient-to-br from-miun-card/40 to-miun-card/20 backdrop-blur-sm rounded-xl p-4 border border-miun-border/20">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1.5 h-1.5 bg-gradient-to-r from-[#FF5E3A] to-[#FD2062] rounded-full"></div>
              <span className="text-white/90 text-xs font-medium">Sobre</span>
            </div>
            <p className="text-miun-text-secondary text-sm leading-relaxed">
              {business.description}
            </p>
          </div>
        )}

        {/* Quick Actions - Enhanced Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Button 
            onClick={handleGetDirections}
            className="bg-gradient-to-r from-[#FF5E3A] to-[#FD2062] hover:from-[#FF5E3A]/90 hover:to-[#FD2062]/90 text-white font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200"
          >
            <Navigation className="w-4 h-4 mr-2" />
            Como Chegar
          </Button>
          
          {business?.phone ? (
            <Button 
              onClick={() => window.open(`tel:${business?.phone}`, '_self')}
              className="bg-black hover:bg-gray-900 text-white font-semibold py-3.5 rounded-xl border border-gray-700 hover:border-gray-600 transform hover:scale-[1.02] transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <Phone className="w-4 h-4 mr-2" />
              Contato Direto
            </Button>
          ) : (
            <Button 
              onClick={handleShare}
              className="bg-gradient-to-br from-miun-card/80 to-miun-card/60 border border-miun-border/50 text-white font-semibold py-3.5 rounded-xl hover:border-blue-400/60 hover:bg-gradient-to-br hover:from-blue-500/20 hover:to-blue-600/20 transform hover:scale-[1.02] transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <Share className="w-4 h-4 mr-2" />
              Compartilhar
            </Button>
          )}
        </div>

        {/* Compact Info Cards */}
        <div className="space-y-4">
          
          {/* Contact Info */}
          <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 border border-miun-border/30 hover:border-miun-border/50 transition-all duration-300 group">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 bg-gradient-to-r from-[#FF5E3A] to-[#FD2062] rounded-full"></div>
              <h3 className="text-white font-semibold text-sm group-hover:text-orange-200 transition-colors">Contato</h3>
            </div>
            <div className="space-y-2">
              
              {business?.phone && (
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-lg bg-green-500/20 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-3 h-3 text-green-400" />
                  </div>
                  <span className="text-white text-xs font-medium">{business.phone}</span>
                </div>
              )}

              {businessDetails.email && (
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-3 h-3 text-blue-400" />
                  </div>
                  <span className="text-white text-xs font-medium truncate">{businessDetails.email}</span>
                </div>
              )}

              {businessDetails.instagram && (
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-lg bg-pink-500/20 flex items-center justify-center flex-shrink-0">
                    <Instagram className="w-3 h-3 text-pink-400" />
                  </div>
                  <button 
                    onClick={() => window.open(`https://instagram.com/${businessDetails.instagram}`, '_blank')}
                    className="text-pink-400 text-xs font-medium hover:underline truncate"
                  >
                    {businessDetails.instagram}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Business Details */}
          <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 border border-miun-border/30 hover:border-miun-border/50 transition-all duration-300 group">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 bg-gradient-to-r from-[#FF5E3A] to-[#FD2062] rounded-full"></div>
              <h3 className="text-white font-semibold text-sm group-hover:text-orange-200 transition-colors">Detalhes</h3>
            </div>
            <div className="space-y-2">
              
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-3 h-3 text-purple-400" />
                </div>
                <span className="text-miun-text-secondary text-xs leading-relaxed">
                  {businessDetails.detailedAddress || 'Endereço não informado'}
                </span>
              </div>

              {businessDetails.workingHours && (
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-lg bg-orange-500/20 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-3 h-3 text-orange-400" />
                  </div>
                  <span className="text-white text-xs font-medium">{businessDetails.workingHours}</span>
                </div>
              )}

              {businessDetails.priceRange && (
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-lg bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                    <DollarSign className="w-3 h-3 text-yellow-400" />
                  </div>
                  <span className="text-white text-xs font-medium">{businessDetails.priceRange}</span>
                </div>
              )}
            </div>
          </div>

          {/* Reviews Section */}
          <div className="space-y-4">
            {/* Add Review Button for logged in users */}
            {!showReviewForm && (
              <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 border border-miun-border/30 hover:border-miun-border/50 transition-all duration-300">
                <button
                  onClick={() => setShowReviewForm(true)}
                  className="w-full flex items-center justify-center gap-3 text-white hover:text-orange-200 transition-colors py-2"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-full flex items-center justify-center">
                    <Star className="w-4 h-4 text-orange-400" />
                  </div>
                  <span className="font-medium">
                    {userReview ? "Editar Avaliação" : "Avaliar este negócio"}
                  </span>
                </button>
              </div>
            )}

            {/* Review Form */}
            {showReviewForm && (
              <ReviewForm
                businessId={business?.id!}
                onSuccess={() => setShowReviewForm(false)}
                onCancel={() => setShowReviewForm(false)}
                existingReview={userReview ? {
                  id: userReview.id,
                  rating: userReview.rating,
                  comment: userReview.comment
                } : null}
              />
            )}

            {/* Reviews List */}
            {reviews.length > 0 ? (
              <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 border border-miun-border/30 hover:border-miun-border/50 transition-all duration-300 group">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-gradient-to-r from-[#FF5E3A] to-[#FD2062] rounded-full"></div>
                  <h3 className="text-white font-semibold text-sm group-hover:text-orange-200 transition-colors">
                    Avaliações ({reviews.length})
                  </h3>
                </div>
                <div className="space-y-3">
                  {reviews.slice(0, showAllReviews ? reviews.length : 3).map((review) => (
                    <div key={review.id} className="flex gap-3 p-3 bg-miun-card/30 rounded-lg border border-miun-border/20 hover:border-miun-border/40 transition-all">
                      {/* Profile Picture */}
                      <div className="flex-shrink-0">
                        {review.userProfilePicture ? (
                          <img
                            src={review.userProfilePicture}
                            alt={review.userName || 'Usuário'}
                            className="w-10 h-10 rounded-full object-cover border-2 border-gradient-to-r from-orange-500 to-pink-500"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {(review.userName || 'U')[0].toUpperCase()}
                          </div>
                        )}
                      </div>
                      
                      {/* Review Content */}
                      <div className="flex-1 min-w-0 space-y-1">
                        {/* Header with name, rating and date */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-white text-sm font-medium truncate">
                              {review.userName || 'Usuário'}
                            </span>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < review.rating
                                      ? "text-orange-500 fill-current"
                                      : "text-miun-text-secondary/30"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-miun-text-secondary/60 text-xs flex-shrink-0">
                            {review.createdAt ? new Date(review.createdAt).toLocaleDateString('pt-BR') : ''}
                          </span>
                        </div>
                        
                        {/* Bio */}
                        {review.userBio && (
                          <p className="text-miun-text-secondary/80 text-xs italic">
                            {review.userBio}
                          </p>
                        )}
                        
                        {/* Comment */}
                        {review.comment && (
                          <p className="text-miun-text-secondary text-sm leading-relaxed">
                            {review.comment}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Show More/Less Button */}
                {reviews.length > 3 && (
                  <button
                    onClick={() => setShowAllReviews(!showAllReviews)}
                    className="w-full mt-3 pt-3 border-t border-miun-border/20 text-orange-400 hover:text-orange-300 text-xs font-medium transition-colors"
                  >
                    {showAllReviews ? 'Ver menos' : `Ver todas (${reviews.length})`}
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 border border-miun-border/30 hover:border-miun-border/50 transition-all duration-300 text-center group">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Star className="w-6 h-6 text-orange-400" />
                </div>
                <p className="text-miun-text-secondary text-xs group-hover:text-white/80 transition-colors">Ainda não há avaliações</p>
                <p className="text-miun-text-secondary/60 text-xs mt-1">Seja o primeiro a compartilhar sua experiência!</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Bottom Spacing for Mobile Navigation */}
        <div className="h-20"></div>
      </div>

      <BottomNavigation />
    </div>
  );
}