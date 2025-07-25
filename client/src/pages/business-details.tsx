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
  Copy,
  Grid3X3,
  Wifi,
  Car,
  Coffee,
  Utensils,
  CreditCard,
  Users,
  Flag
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
import { PhotoGalleryModal } from '@/components/photo-gallery-modal';

export default function BusinessDetails() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const businessId = parseInt(params.id as string);
  
  const [isFavorited, setIsFavorited] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showAllPhotos, setShowAllPhotos] = useState(false);

  // Fetch business details
  const { data: business, isLoading } = useQuery<Business & { categoryName?: string; distance?: number }>({
    queryKey: ['/api/businesses', businessId],
    enabled: !isNaN(businessId),
  });

  // Fetch reviews
  const { data: reviews = [], refetch: refetchReviews } = useQuery<ReviewWithUser[]>({
    queryKey: ['/api/businesses', businessId, 'reviews'],
    enabled: !isNaN(businessId),
  });

  // Check if user has existing review
  const { data: userReview } = useQuery<Review>({
    queryKey: ['/api/reviews/user', businessId],
    enabled: !isNaN(businessId),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="text-center py-16">
          <h1 className="text-2xl font-bold text-white mb-4">Negócio não encontrado</h1>
          <Button onClick={() => setLocation('/')} variant="outline">
            Voltar ao início
          </Button>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  const photos = business.photos || [];
  const averageRating = business.rating ? parseFloat(business.rating) : 0;

  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleReviewSuccess = () => {
    setShowReviewForm(false);
    refetchReviews();
  };

  const amenities = [
    { icon: Wifi, label: "Wi-Fi gratuito" },
    { icon: Car, label: "Estacionamento" },
    { icon: Coffee, label: "Café disponível" },
    { icon: Utensils, label: "Área gourmet" },
    { icon: CreditCard, label: "Aceita cartão" },
    { icon: Users, label: "Grupos aceitos" }
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      
      {/* Header with back button */}
      <div className="sticky top-16 z-40 bg-black/95 backdrop-blur-sm border-b border-miun-border/30 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/')}
            className="flex items-center gap-2 text-white hover:text-orange-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="flex items-center gap-2 text-white hover:text-orange-200">
              <Share className="w-4 h-4" />
              Compartilhar
            </Button>
            <Button variant="ghost" size="sm" className="flex items-center gap-2 text-white hover:text-orange-200">
              <Heart className="w-4 h-4" />
              Salvar
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Photo Gallery */}
        <div className="mb-8">
          {photos.length > 0 ? (
            <div className="grid grid-cols-4 gap-2 h-96 rounded-xl overflow-hidden">
              {/* Main photo */}
              <div 
                className="col-span-2 row-span-2 relative group cursor-pointer" 
                onClick={() => {
                  setCurrentPhotoIndex(0);
                  setShowAllPhotos(true);
                }}
              >
                <img
                  src={photos[0]}
                  alt={business.name}
                  className="w-full h-full object-cover group-hover:brightness-90 transition-all"
                />
              </div>
              
              {/* Side photos */}
              {photos.slice(1, 5).map((photo, index) => (
                <div 
                  key={index} 
                  className="relative group cursor-pointer" 
                  onClick={() => {
                    setCurrentPhotoIndex(index + 1);
                    setShowAllPhotos(true);
                  }}
                >
                  <img
                    src={photo}
                    alt={`${business.name} - ${index + 2}`}
                    className="w-full h-full object-cover group-hover:brightness-90 transition-all"
                  />
                  {index === 3 && photos.length > 5 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="text-white text-center">
                        <Grid3X3 className="w-6 h-6 mx-auto mb-1" />
                        <span className="text-sm font-medium">+{photos.length - 5}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              
              {/* Show all photos button */}
              <Button
                variant="outline"
                size="sm"
                className="absolute bottom-4 right-4 bg-black/90 backdrop-blur-sm border-miun-border text-white hover:bg-miun-card/50"
                onClick={() => setShowAllPhotos(true)}
              >
                <Grid3X3 className="w-4 h-4 mr-2" />
                Mostrar todas as fotos
              </Button>
            </div>
          ) : (
            <div className="h-96 bg-miun-card/30 rounded-xl flex items-center justify-center border border-miun-border/20">
              <div className="text-center text-miun-text-secondary">
                <Camera className="w-12 h-12 mx-auto mb-2" />
                <p>Nenhuma foto disponível</p>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title and basic info */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary" className="bg-gradient-to-r from-orange-500/20 to-pink-500/20 text-orange-300 border border-orange-500/30">
                  {business.categoryName || 'Categoria'}
                </Badge>
                {business.isVerified && (
                  <Badge variant="secondary" className="bg-green-500/20 text-green-300 border border-green-500/30 flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    Verificado
                  </Badge>
                )}
              </div>
              
              <h1 className="text-3xl font-bold text-white mb-3">{business.name}</h1>
              
              <div className="flex items-center gap-4 text-sm text-miun-text-secondary mb-4">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-orange-500 fill-current" />
                  <span className="font-medium text-white">{averageRating.toFixed(1)}</span>
                  <span>·</span>
                  <span className="underline cursor-pointer hover:text-orange-300">
                    {reviews.length} avaliações
                  </span>
                </div>
                <span>·</span>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{business.neighborhood}, {business.city}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-6 border border-miun-border/30">
              <h2 className="text-xl font-semibold mb-4 text-white">Sobre este lugar</h2>
              <p className="text-miun-text-secondary leading-relaxed">{business.description}</p>
            </div>

            {/* Amenities */}
            <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-6 border border-miun-border/30">
              <h2 className="text-xl font-semibold mb-4 text-white">O que este lugar oferece</h2>
              <div className="grid grid-cols-2 gap-4">
                {amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-miun-card/40 border border-miun-border/20 rounded-lg hover:border-miun-border/40 transition-all">
                    <amenity.icon className="w-5 h-5 text-orange-400" />
                    <span className="text-miun-text-secondary">{amenity.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Working Hours */}
            {business.workingHours && (
              <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-6 border border-miun-border/30">
                <h2 className="text-xl font-semibold mb-4 text-white">Horário de funcionamento</h2>
                <div className="bg-miun-card/40 rounded-lg p-4 border border-miun-border/20">
                  <pre className="text-sm text-miun-text-secondary whitespace-pre-wrap">{business.workingHours}</pre>
                </div>
              </div>
            )}

            {/* Reviews Section */}
            <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-6 border border-miun-border/30">
              <div className="flex items-center gap-2 mb-6">
                <Star className="w-6 h-6 text-orange-500 fill-current" />
                <h2 className="text-xl font-semibold text-white">
                  {averageRating.toFixed(1)} · {reviews.length} avaliações
                </h2>
              </div>

              {reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews.slice(0, showAllReviews ? reviews.length : 6).map((review) => (
                    <div key={review.id} className="flex gap-4 p-4 bg-miun-card/40 rounded-lg border border-miun-border/20 hover:border-miun-border/40 transition-all">
                      <div className="flex-shrink-0">
                        {review.userProfilePicture ? (
                          <img
                            src={review.userProfilePicture}
                            alt={review.userName || 'Usuário'}
                            className="w-12 h-12 rounded-full object-cover border-2 border-orange-500/30"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                            {(review.userName || 'U')[0].toUpperCase()}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-white">{review.userName || 'Usuário'}</span>
                          <span className="text-miun-text-secondary text-sm">
                            {review.createdAt ? new Date(review.createdAt).toLocaleDateString('pt-BR', { 
                              year: 'numeric', month: 'long' 
                            }) : ''}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating
                                  ? "text-orange-500 fill-current"
                                  : "text-miun-text-secondary/30"
                              }`}
                            />
                          ))}
                        </div>
                        
                        {review.userBio && (
                          <p className="text-miun-text-secondary/80 text-sm mb-2 italic">{review.userBio}</p>
                        )}
                        
                        {review.comment && (
                          <p className="text-miun-text-secondary leading-relaxed">{review.comment}</p>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {reviews.length > 6 && (
                    <Button
                      variant="outline"
                      onClick={() => setShowAllReviews(!showAllReviews)}
                      className="w-full mt-4 border-miun-border text-white hover:bg-miun-card/50"
                    >
                      {showAllReviews ? 'Ver menos avaliações' : `Mostrar todas as ${reviews.length} avaliações`}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 bg-miun-card/40 rounded-lg border border-miun-border/20">
                  <Star className="w-12 h-12 text-orange-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">Ainda não há avaliações</h3>
                  <p className="text-miun-text-secondary">Seja o primeiro a avaliar este lugar!</p>
                </div>
              )}
            </div>

            {/* Location */}
            <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-6 border border-miun-border/30">
              <h2 className="text-xl font-semibold mb-4 text-white">Onde você estará</h2>
              <div className="bg-miun-card/40 rounded-lg h-64 flex items-center justify-center mb-4 border border-miun-border/20">
                <div className="text-center text-miun-text-secondary">
                  <MapPin className="w-8 h-8 mx-auto mb-2 text-orange-400" />
                  <p>Mapa da localização</p>
                </div>
              </div>
              <p className="text-miun-text-secondary">{business.address}</p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-32">
              <Card className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl border border-miun-border/30 shadow-2xl">
                <CardContent className="p-6">
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      {business.priceRange && (
                        <span className="text-2xl font-bold text-white">{business.priceRange}</span>
                      )}
                      <span className="text-miun-text-secondary">faixa de preço</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="w-4 h-4 text-orange-500 fill-current" />
                      <span className="font-medium text-white">{averageRating.toFixed(1)}</span>
                      <span className="text-miun-text-secondary">· {reviews.length} avaliações</span>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    {business.phone && (
                      <Button variant="outline" className="w-full justify-start border-miun-border text-white hover:bg-miun-card/50">
                        <Phone className="w-4 h-4 mr-3" />
                        Ligar agora
                      </Button>
                    )}
                    
                    {business.website && (
                      <Button variant="outline" className="w-full justify-start border-miun-border text-white hover:bg-miun-card/50">
                        <Globe className="w-4 h-4 mr-3" />
                        Visitar site
                      </Button>
                    )}
                    
                    {business.instagram && (
                      <Button variant="outline" className="w-full justify-start border-miun-border text-white hover:bg-miun-card/50">
                        <Instagram className="w-4 h-4 mr-3" />
                        Ver no Instagram
                      </Button>
                    )}
                    
                    <Button 
                      variant="outline" 
                      className="w-full justify-start border-miun-border text-white hover:bg-miun-card/50"
                      onClick={() => setShowReviewForm(true)}
                    >
                      <MessageCircle className="w-4 h-4 mr-3" />
                      {userReview ? "Editar avaliação" : "Avaliar este lugar"}
                    </Button>
                  </div>

                  <Button className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-medium">
                    Adicionar aos favoritos
                  </Button>

                  <div className="mt-4 pt-4 border-t border-miun-border/30">
                    <div className="flex items-center gap-2 text-sm text-miun-text-secondary hover:text-orange-300 cursor-pointer transition-colors">
                      <Flag className="w-4 h-4" />
                      <span>Denunciar este anúncio</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Photo Gallery Modal */}
      <PhotoGalleryModal
        photos={photos}
        businessName={business.name}
        isOpen={showAllPhotos}
        onClose={() => setShowAllPhotos(false)}
        initialIndex={currentPhotoIndex}
      />

      {/* Review Form Modal */}
      {showReviewForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <ReviewForm
              businessId={business.id}
              onSuccess={handleReviewSuccess}
              onCancel={() => setShowReviewForm(false)}
              existingReview={userReview ? {
                id: userReview.id,
                rating: userReview.rating,
                comment: userReview.comment
              } : null}
            />
          </div>
        </div>
      )}

      <Footer />
      <BottomNavigation />
    </div>
  );
}