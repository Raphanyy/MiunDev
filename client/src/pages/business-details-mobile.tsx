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
  Flag,
  HelpCircle,
  AlertTriangle,
  Ban,
  Bookmark,
  ThumbsUp,
  Quote,
  FileText,
  UserCheck,
  Crown,
  Zap,
  TrendingUp,
  Activity,
  ChevronDown,
  ChevronUp,
  Info,
  Lock,
  RefreshCw,
  BadgeCheck,
  X,
  MoreHorizontal
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useLocation } from 'wouter';
import { Business, Review, ReviewWithUser } from '@shared/schema';
import { ReviewForm } from '@/components/review-form';
import { PhotoGalleryModal } from '@/components/photo-gallery-modal';

/**
 * PÁGINA DE DETALHES MOBILE - INSPIRADA NO AIRBNB
 * 
 * Layout mobile-first baseado no design do Airbnb:
 * - Galeria de fotos full-width com swipe
 * - Header sticky minimalista
 * - Cards de informação compactos
 * - Bottom bar fixo com ação principal
 * - Seções colapsáveis para otimização de espaço
 * - Scroll vertical contínuo
 */
export default function BusinessDetailsMobile() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const businessId = parseInt(params.id as string);
  
  const [isFavorited, setIsFavorited] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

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

  if (isLoading || !business) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Carregando...</div>
      </div>
    );
  }

  const photos = business.photos || [];
  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  // Amenities mapping
  const amenities = business.amenities?.map(amenity => {
    const iconMap: { [key: string]: any } = {
      'Wi-Fi gratuito': Wifi,
      'Estacionamento': Car,
      'Ar condicionado': Activity,
      'Cartão de crédito': CreditCard,
      'Pet friendly': Users,
      'Acessibilidade': Users,
      'Música ao vivo': Coffee,
      'Área externa': Coffee,
      'TV': Coffee,
      'Banheiro': Coffee,
      'Delivery': Coffee,
      'Ambiente climatizado': Activity,
      'Área fumante': Coffee,
      'Playground': Users,
      'Área VIP': Coffee,
      'Serviço de mesa': Utensils
    };
    
    return {
      icon: iconMap[amenity] || Coffee,
      label: amenity,
      category: "Serviços"
    };
  }) || [];

  const faqs = business?.faqs || [];

  const policies = [
    ...(business?.policies?.agePolicy ? [{
      title: 'Política de Idade',
      description: business.policies.agePolicy,
      icon: UserCheck
    }] : []),
    ...(business?.policies?.cancellationPolicy ? [{
      title: 'Cancelamento',
      description: business.policies.cancellationPolicy,
      icon: RefreshCw
    }] : []),
    ...(business?.policies?.houseRules ? [{
      title: 'Regras da Casa',
      description: business.policies.houseRules,
      icon: FileText
    }] : []),
    ...(business?.policies?.safetyPolicy ? [{
      title: 'Política de Segurança',
      description: business.policies.safetyPolicy,
      icon: Shield
    }] : [])
  ];

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Sticky Header - Estilo Airbnb */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
        <div className="flex items-center justify-between px-4 py-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/')}
            className="p-2 rounded-full hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5 text-gray-800" />
          </Button>
          
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="p-2 rounded-full hover:bg-gray-100">
              <Share className="w-5 h-5 text-gray-800" />
            </Button>
            <Button variant="ghost" size="sm" className="p-2 rounded-full hover:bg-gray-100">
              <Heart className="w-5 h-5 text-gray-800" />
            </Button>
          </div>
        </div>
      </div>

      {/* Photo Gallery - Full Width Airbnb Style */}
      <div className="pt-16">
        {photos.length > 0 ? (
          <div className="relative h-80">
            <img
              src={photos[currentPhotoIndex]}
              alt={business.name}
              className="w-full h-full object-cover"
            />
            
            {/* Photo Counter */}
            <div className="absolute top-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
              {currentPhotoIndex + 1} / {photos.length}
            </div>
            
            {/* Navigation Dots */}
            {photos.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                {photos.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentPhotoIndex(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentPhotoIndex ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            )}
            
            {/* Navigation Arrows */}
            {photos.length > 1 && (
              <>
                {currentPhotoIndex > 0 && (
                  <button
                    onClick={() => setCurrentPhotoIndex(currentPhotoIndex - 1)}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center"
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-800" />
                  </button>
                )}
                {currentPhotoIndex < photos.length - 1 && (
                  <button
                    onClick={() => setCurrentPhotoIndex(currentPhotoIndex + 1)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center"
                  >
                    <ChevronRight className="w-4 h-4 text-gray-800" />
                  </button>
                )}
              </>
            )}
            
            {/* Ver todas as fotos */}
            <Button
              onClick={() => setShowAllPhotos(true)}
              className="absolute bottom-4 right-4 bg-white text-black hover:bg-gray-100 text-sm"
            >
              <Grid3X3 className="w-4 h-4 mr-1" />
              Ver fotos
            </Button>
          </div>
        ) : (
          <div className="h-80 bg-gray-100 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <Camera className="w-12 h-12 mx-auto mb-2" />
              <p>Nenhuma foto disponível</p>
            </div>
          </div>
        )}
      </div>

      {/* Content Container */}
      <div className="px-4 py-6 pb-32">
        {/* Title Section */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className="bg-orange-100 text-orange-700 border-orange-200">
              {business.categoryName || 'Categoria'}
            </Badge>
            {business.isVerified && (
              <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200 flex items-center gap-1">
                <Shield className="w-3 h-3" />
                Verificado
              </Badge>
            )}
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{business.name}</h1>
          
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-orange-500 fill-current" />
              <span className="font-medium text-gray-900">{averageRating.toFixed(1)}</span>
              <span className="underline">
                {reviews.length} avaliações
              </span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{business.neighborhood}, {business.city}</span>
            </div>
          </div>
        </div>

        {/* Price Section */}
        {business.priceRange && (
          <div className="mb-6 p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xl font-bold text-gray-900">{business.priceRange}</span>
                <span className="text-gray-600 ml-2">faixa de preço</span>
              </div>
              <div className="flex items-center gap-1 text-sm">
                <Star className="w-4 h-4 text-orange-500 fill-current" />
                <span className="font-medium">{averageRating.toFixed(1)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Description */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Sobre este lugar</h2>
          <p className="text-gray-700 leading-relaxed">{business.description}</p>
        </div>

        {/* Working Hours */}
        {business.workingHours && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Horário de funcionamento</h2>
            <div className="bg-gray-50 rounded-xl p-4">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap">{business.workingHours}</pre>
            </div>
          </div>
        )}

        {/* Amenities */}
        {amenities.length > 0 && (
          <div className="mb-6">
            <button
              onClick={() => toggleSection('amenities')}
              className="w-full flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              <h2 className="text-lg font-semibold text-gray-900">O que este lugar oferece</h2>
              {expandedSection === 'amenities' ? (
                <ChevronUp className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              )}
            </button>
            
            {expandedSection === 'amenities' && (
              <div className="mt-4 space-y-3">
                {amenities.slice(0, showAllAmenities ? amenities.length : 6).map((amenity, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <amenity.icon className="w-5 h-5 text-orange-500" />
                    <span className="text-gray-900">{amenity.label}</span>
                  </div>
                ))}
                {amenities.length > 6 && (
                  <Button
                    variant="outline"
                    onClick={() => setShowAllAmenities(!showAllAmenities)}
                    className="w-full mt-3"
                  >
                    {showAllAmenities ? 'Ver menos' : `Mostrar todas (${amenities.length})`}
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Reviews */}
        <div className="mb-6">
          <button
            onClick={() => toggleSection('reviews')}
            className="w-full flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
          >
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-orange-500 fill-current" />
              <h2 className="text-lg font-semibold text-gray-900">
                {averageRating.toFixed(1)} · {reviews.length} avaliações
              </h2>
            </div>
            {expandedSection === 'reviews' ? (
              <ChevronUp className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </button>
          
          {expandedSection === 'reviews' && (
            <div className="mt-4">
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.slice(0, showAllReviews ? reviews.length : 3).map((review) => (
                    <div key={review.id} className="p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0">
                          {review.userProfilePicture ? (
                            <img
                              src={review.userProfilePicture}
                              alt={review.userName || 'Usuário'}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                              {(review.userName || 'U')[0].toUpperCase()}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900 text-sm">{review.userName || 'Usuário'}</span>
                            <span className="text-gray-500 text-xs">
                              {review.createdAt ? new Date(review.createdAt).toLocaleDateString('pt-BR', { 
                                year: 'numeric', month: 'long' 
                              }) : ''}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-1 mb-2">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < review.rating
                                    ? "text-orange-500 fill-current"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          
                          {review.comment && (
                            <p className="text-gray-700 text-sm">{review.comment}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {reviews.length > 3 && (
                    <Button
                      variant="outline"
                      onClick={() => setShowAllReviews(!showAllReviews)}
                      className="w-full"
                    >
                      {showAllReviews ? 'Ver menos' : `Mostrar todas (${reviews.length})`}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Star className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <h3 className="font-medium text-gray-900 mb-2">Ainda não há avaliações</h3>
                  <p className="text-gray-600 text-sm">Seja o primeiro a avaliar este lugar!</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Host Info */}
        {business?.hostInfo && (
          <div className="mb-6">
            <button
              onClick={() => toggleSection('host')}
              className="w-full flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              <h2 className="text-lg font-semibold text-gray-900">Conheça o proprietário</h2>
              {expandedSection === 'host' ? (
                <ChevronUp className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              )}
            </button>
            
            {expandedSection === 'host' && (
              <div className="mt-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold">
                    {business.hostInfo.name ? business.hostInfo.name[0] : business.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900">
                        {business.hostInfo.name || 'Administrador'}
                      </h3>
                      {business.hostInfo.isSuperhostEligible && (
                        <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">
                          <Crown className="w-3 h-3 mr-1" />
                          Superhost
                        </Badge>
                      )}
                    </div>
                    {business.hostInfo.bio && (
                      <p className="text-gray-600 text-sm mb-3">{business.hostInfo.bio}</p>
                    )}
                    <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Entrar em contato
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Policies */}
        {policies.length > 0 && (
          <div className="mb-6">
            <button
              onClick={() => toggleSection('policies')}
              className="w-full flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              <h2 className="text-lg font-semibold text-gray-900">Políticas e regras</h2>
              {expandedSection === 'policies' ? (
                <ChevronUp className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              )}
            </button>
            
            {expandedSection === 'policies' && (
              <div className="mt-4 space-y-3">
                {policies.map((policy, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <policy.icon className="w-5 h-5 text-orange-500 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">{policy.title}</h4>
                      <p className="text-sm text-gray-600">{policy.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Location */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Onde você estará</h2>
          <div className="bg-gray-100 rounded-xl h-48 flex items-center justify-center mb-4">
            <div className="text-center text-gray-500">
              <MapPin className="w-8 h-8 mx-auto mb-2" />
              <p>Mapa da localização</p>
            </div>
          </div>
          <p className="text-gray-700 mb-3">{business.address}</p>
          <Button variant="outline" className="w-full">
            <Navigation className="w-4 h-4 mr-2" />
            Abrir no mapa
          </Button>
        </div>

        {/* Contact Actions */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {business.phone && (
            <Button variant="outline" className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              Ligar
            </Button>
          )}
          {business.website && (
            <Button variant="outline" className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Site
            </Button>
          )}
          {business.instagram && (
            <Button variant="outline" className="flex items-center gap-2">
              <Instagram className="w-4 h-4" />
              Instagram
            </Button>
          )}
          <Button variant="outline" className="flex items-center gap-2">
            <Share className="w-4 h-4" />
            Compartilhar
          </Button>
        </div>
      </div>

      {/* Fixed Bottom Bar - Estilo Airbnb */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 safe-area-inset-bottom">
        <div className="flex items-center justify-between">
          <div>
            {business.priceRange && (
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-gray-900">{business.priceRange}</span>
                <span className="text-gray-600 text-sm">faixa</span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-orange-500 fill-current" />
              <span className="font-medium text-gray-900 text-sm">{averageRating.toFixed(1)}</span>
              <span className="text-gray-600 text-sm">({reviews.length})</span>
            </div>
          </div>
          
          <Button className="bg-orange-500 hover:bg-orange-600 text-white px-8">
            Reservar
          </Button>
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
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
          <div className="bg-white rounded-t-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Avaliar este lugar</h2>
                <Button variant="ghost" onClick={() => setShowReviewForm(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>
            <div className="p-4">
              <ReviewForm
                businessId={businessId}
                existingReview={userReview}
                onSuccess={() => {
                  setShowReviewForm(false);
                  refetchReviews();
                }}
                onCancel={() => setShowReviewForm(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}