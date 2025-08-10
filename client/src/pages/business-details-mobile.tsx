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
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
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
  const { data: userReview, refetch: refetchUserReview } = useQuery<Review>({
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

  const faqs = (business?.faqs as Array<{question: string, answer: string}>) || [];

  const policies = [
    ...((business?.policies as any)?.agePolicy ? [{
      title: 'Política de Idade',
      description: (business.policies as any).agePolicy,
      icon: UserCheck
    }] : []),
    ...((business?.policies as any)?.cancellationPolicy ? [{
      title: 'Cancelamento',
      description: (business.policies as any).cancellationPolicy,
      icon: RefreshCw
    }] : []),
    ...((business?.policies as any)?.houseRules ? [{
      title: 'Regras da Casa',
      description: (business.policies as any).houseRules,
      icon: FileText
    }] : []),
    ...((business?.policies as any)?.safetyPolicy ? [{
      title: 'Política de Segurança',
      description: (business.policies as any).safetyPolicy,
      icon: Shield
    }] : [])
  ];

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  // Swipe handlers with fluid animations
  const minSwipeDistance = 50;
  const maxDragDistance = 150;

  const onTouchStart = (e: React.TouchEvent) => {
    if (isTransitioning) return;
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
    setDragOffset(0);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!touchStart || isTransitioning) return;
    
    const currentTouch = e.targetTouches[0].clientX;
    const diff = currentTouch - touchStart;
    
    // Limit drag distance for smooth feel
    const clampedDiff = Math.max(-maxDragDistance, Math.min(maxDragDistance, diff));
    setDragOffset(clampedDiff);
    setTouchEnd(currentTouch);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd || isTransitioning) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    setIsTransitioning(true);
    setDragOffset(0);

    if (isLeftSwipe && currentPhotoIndex < photos.length - 1) {
      setCurrentPhotoIndex(currentPhotoIndex + 1);
    } else if (isRightSwipe && currentPhotoIndex > 0) {
      setCurrentPhotoIndex(currentPhotoIndex - 1);
    }

    // Reset transition state after animation
    setTimeout(() => {
      setIsTransitioning(false);
    }, 300);
  };

  const changePhoto = (index: number) => {
    if (isTransitioning || index === currentPhotoIndex) return;
    
    setIsTransitioning(true);
    setCurrentPhotoIndex(index);
    
    setTimeout(() => {
      setIsTransitioning(false);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Sticky Header - Estilo Airbnb com cores Miun */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-miun-border/30">
        <div className="flex items-center justify-between px-4 py-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/')}
            className="p-2 rounded-full hover:bg-miun-card/30 transition-all"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </Button>
          
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="p-2 rounded-full hover:bg-miun-card/30 transition-all">
              <Share className="w-5 h-5 text-white" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className={`p-2 rounded-full hover:bg-miun-card/30 transition-all ${isFavorited ? 'text-orange-400' : 'text-white'}`}
              onClick={() => setIsFavorited(!isFavorited)}
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
            </Button>
          </div>
        </div>
      </div>

      {/* Photo Gallery Mobile - Swipe APENAS (UMA FOTO POR VEZ) */}
      <div className="relative w-full h-80 mt-16 overflow-hidden bg-black">
        {photos.length > 0 ? (
          <>
            {/* Container de swipe fluido - UMA FOTO VISÍVEL */}
            <div 
              className="relative w-full h-full touch-pan-y overflow-hidden"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              {/* Foto atual com feedback de drag */}
              <div 
                className={`w-full h-full ${isTransitioning ? 'transition-transform duration-300 ease-out' : ''}`}
                style={{ 
                  transform: `translateX(${dragOffset}px)`
                }}
              >
                <img
                  src={photos[currentPhotoIndex]}
                  alt={`${business.name} - ${currentPhotoIndex + 1} de ${photos.length}`}
                  className="w-full h-full object-cover select-none"
                  draggable={false}
                />
              </div>
              
              {/* Overlay escuro para melhor contraste */}
              <div className="absolute inset-0 bg-black/10 pointer-events-none"></div>
            </div>
            
            {/* Contador de fotos - Estilo Airbnb */}
            <div className="absolute top-4 right-4 z-20">
              <div className="bg-black/70 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-sm font-medium">
                {currentPhotoIndex + 1} / {photos.length}
              </div>
            </div>
            
            {/* Dots de navegação - Apenas se múltiplas fotos */}
            {photos.length > 1 && (
              <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20">
                <div className="flex gap-2">
                  {photos.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => changePhoto(index)}
                      disabled={isTransitioning}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === currentPhotoIndex 
                          ? 'bg-white scale-125 shadow-lg' 
                          : 'bg-white/60 hover:bg-white/80 hover:scale-110'
                      } ${isTransitioning ? 'pointer-events-none' : ''}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-900/50">
            <div className="text-center text-gray-400">
              <Camera className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Sem fotos</p>
            </div>
          </div>
        )}
      </div>

      {/* Content Container */}
      <div className="px-4 py-6 pb-32">
        {/* Title Section */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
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
          
          <h1 className="text-2xl font-bold text-white mb-3 leading-tight">{business.name}</h1>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-miun-text-secondary">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-orange-500 fill-current" />
              <span className="font-medium text-white">{averageRating.toFixed(1)}</span>
              <span className="underline hover:text-orange-300 transition-colors cursor-pointer">
                {reviews.length} avaliações
              </span>
            </div>
            <span className="hidden sm:inline">•</span>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4 text-orange-400" />
              <span>{business.neighborhood}, {business.city}</span>
            </div>
          </div>
        </div>

        {/* Price Section */}
        {business.priceRange && (
          <div className="mb-6 p-4 bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl border border-miun-border/30">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xl font-bold text-white">{business.priceRange}</span>
                <span className="text-miun-text-secondary ml-2">faixa de preço</span>
              </div>
              <div className="flex items-center gap-1 text-sm">
                <Star className="w-4 h-4 text-orange-500 fill-current" />
                <span className="font-medium text-white">{averageRating.toFixed(1)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Description */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-1 h-5 bg-gradient-to-b from-orange-500 to-pink-500 rounded-full"></div>
            Sobre este lugar
          </h2>
          <p className="text-miun-text-secondary leading-relaxed">{business.description}</p>
        </div>

        {/* Working Hours */}
        {business.workingHours && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <div className="w-1 h-5 bg-gradient-to-b from-orange-500 to-pink-500 rounded-full"></div>
              Horário de funcionamento
            </h2>
            <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 border border-miun-border/30">
              <div className="p-3 bg-miun-card/40 rounded-lg border border-miun-border/20">
                <pre className="text-sm text-miun-text-secondary whitespace-pre-wrap">{String(business.workingHours)}</pre>
              </div>
            </div>
          </div>
        )}

        {/* Amenities */}
        {amenities.length > 0 && (
          <div className="mb-6">
            <button
              onClick={() => toggleSection('amenities')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl border border-miun-border/30 rounded-xl hover:from-miun-card/70 hover:to-miun-card/40 transition-all"
            >
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <div className="w-1 h-5 bg-gradient-to-b from-orange-500 to-pink-500 rounded-full"></div>
                O que este lugar oferece
              </h2>
              {expandedSection === 'amenities' ? (
                <ChevronUp className="w-5 h-5 text-orange-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-orange-400" />
              )}
            </button>
            
            {expandedSection === 'amenities' && (
              <div className="mt-4 space-y-3">
                {amenities.slice(0, showAllAmenities ? amenities.length : 6).map((amenity, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-miun-card/40 rounded-lg border border-miun-border/20 hover:border-miun-border/40 transition-all group">
                    <amenity.icon className="w-5 h-5 text-orange-400 group-hover:text-orange-300 transition-colors" />
                    <span className="text-white">{amenity.label}</span>
                  </div>
                ))}
                {amenities.length > 6 && (
                  <Button
                    variant="outline"
                    onClick={() => setShowAllAmenities(!showAllAmenities)}
                    className="w-full mt-3 border-miun-border text-white hover:bg-miun-card/50"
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
            className="w-full flex items-center justify-between p-4 bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl border border-miun-border/30 rounded-xl hover:from-miun-card/70 hover:to-miun-card/40 transition-all"
          >
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-orange-500 fill-current" />
              <h2 className="text-lg font-semibold text-white">
                {averageRating.toFixed(1)} · {reviews.length} avaliações
              </h2>
            </div>
            {expandedSection === 'reviews' ? (
              <ChevronUp className="w-5 h-5 text-orange-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-orange-400" />
            )}
          </button>
          
          {expandedSection === 'reviews' && (
            <div className="mt-4">
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.slice(0, showAllReviews ? reviews.length : 3).map((review) => (
                    <div key={review.id} className="p-4 bg-miun-card/40 rounded-xl border border-miun-border/20 hover:border-miun-border/40 transition-all">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0">
                          {review.userProfilePicture ? (
                            <img
                              src={review.userProfilePicture}
                              alt={review.userName || 'Usuário'}
                              className="w-10 h-10 rounded-full object-cover border-2 border-orange-500/30"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                              {(review.userName || 'U')[0].toUpperCase()}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-white text-sm">{review.userName || 'Usuário'}</span>
                            <span className="text-miun-text-secondary text-xs">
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
                                    : "text-miun-text-secondary/30"
                                }`}
                              />
                            ))}
                          </div>
                          
                          {review.comment && (
                            <p className="text-miun-text-secondary text-sm leading-relaxed">{review.comment}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {reviews.length > 3 && (
                    <Button
                      variant="outline"
                      onClick={() => setShowAllReviews(!showAllReviews)}
                      className="w-full border-miun-border text-white hover:bg-miun-card/50 mb-3"
                    >
                      {showAllReviews ? 'Ver menos' : `Mostrar todas (${reviews.length})`}
                    </Button>
                  )}
                  
                  {/* Add Review Button */}
                  <Button
                    onClick={() => setShowReviewForm(true)}
                    className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white border-0"
                  >
                    <Star className="w-4 h-4 mr-2" />
                    {userReview ? 'Editar avaliação' : 'Nova avaliação'}
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-orange-500/30">
                    <Star className="w-8 h-8 text-orange-400" />
                  </div>
                  <h3 className="font-medium text-white mb-2">Ainda não há avaliações</h3>
                  <p className="text-miun-text-secondary text-sm mb-4">Seja o primeiro a avaliar este lugar!</p>
                  <Button
                    onClick={() => setShowReviewForm(true)}
                    className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white border-0"
                  >
                    <Star className="w-4 h-4 mr-2" />
                    Nova avaliação
                  </Button>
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
              className="w-full flex items-center justify-between p-4 bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl border border-miun-border/30 rounded-xl hover:from-miun-card/70 hover:to-miun-card/40 transition-all"
            >
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <div className="w-1 h-5 bg-gradient-to-b from-orange-500 to-pink-500 rounded-full"></div>
                Conheça o proprietário
              </h2>
              {expandedSection === 'host' ? (
                <ChevronUp className="w-5 h-5 text-orange-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-orange-400" />
              )}
            </button>
            
            {expandedSection === 'host' && (
              <div className="mt-4 p-4 bg-miun-card/40 rounded-xl border border-miun-border/20">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg shadow-orange-500/30">
                    {(business.hostInfo as any)?.name ? (business.hostInfo as any).name[0] : business.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-white">
                        {(business.hostInfo as any)?.name || 'Administrador'}
                      </h3>
                      {(business.hostInfo as any)?.isSuperhostEligible && (
                        <Badge className="bg-green-500/20 text-green-300 border border-green-500/30 text-xs">
                          <Crown className="w-3 h-3 mr-1" />
                          Superhost
                        </Badge>
                      )}
                    </div>
                    {(business.hostInfo as any)?.bio && (
                      <p className="text-miun-text-secondary text-sm mb-3 leading-relaxed">{(business.hostInfo as any).bio}</p>
                    )}
                  </div>
                </div>
                
                {/* Host Statistics */}
                <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-miun-card/30 rounded-lg border border-miun-border/20">
                  <div className="text-center">
                    <div className="text-lg font-bold text-white">{averageRating.toFixed(1)}</div>
                    <div className="text-xs text-miun-text-secondary">Avaliação</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-white">{reviews.length}</div>
                    <div className="text-xs text-miun-text-secondary">Avaliações</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-white">
                      {(business.hostInfo as any)?.experienceYears || '1+'}
                    </div>
                    <div className="text-xs text-miun-text-secondary">Anos</div>
                  </div>
                </div>
                
                <Button className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white border-0">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Entrar em contato
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Policies */}
        {policies.length > 0 && (
          <div className="mb-6">
            <button
              onClick={() => toggleSection('policies')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl border border-miun-border/30 rounded-xl hover:from-miun-card/70 hover:to-miun-card/40 transition-all"
            >
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <div className="w-1 h-5 bg-gradient-to-b from-orange-500 to-pink-500 rounded-full"></div>
                Políticas e regras
              </h2>
              {expandedSection === 'policies' ? (
                <ChevronUp className="w-5 h-5 text-orange-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-orange-400" />
              )}
            </button>
            
            {expandedSection === 'policies' && (
              <div className="mt-4 space-y-3">
                {policies.map((policy, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-miun-card/40 rounded-lg border border-miun-border/20 hover:border-miun-border/40 transition-all group">
                    <policy.icon className="w-5 h-5 text-orange-400 mt-0.5 group-hover:text-orange-300 transition-colors" />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium text-white mb-1 text-sm">{policy.title}</h4>
                      <p className="text-xs text-miun-text-secondary leading-relaxed">{policy.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FAQ */}
        {faqs.length > 0 && (
          <div className="mb-6">
            <button
              onClick={() => toggleSection('faq')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl border border-miun-border/30 rounded-xl hover:from-miun-card/70 hover:to-miun-card/40 transition-all"
            >
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <div className="w-1 h-5 bg-gradient-to-b from-orange-500 to-pink-500 rounded-full"></div>
                Perguntas frequentes
              </h2>
              {expandedSection === 'faq' ? (
                <ChevronUp className="w-5 h-5 text-orange-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-orange-400" />
              )}
            </button>
            
            {expandedSection === 'faq' && (
              <div className="mt-4 space-y-3">
                {faqs.map((faq: {question: string, answer: string}, index: number) => (
                  <div key={index} className="border border-miun-border/20 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                      className="w-full text-left p-3 bg-miun-card/40 hover:bg-miun-card/60 transition-all flex items-center justify-between"
                    >
                      <span className="font-medium text-white text-sm pr-2">{faq.question}</span>
                      {expandedFaq === index ? (
                        <ChevronUp className="w-4 h-4 text-orange-400 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-orange-400 flex-shrink-0" />
                      )}
                    </button>
                    {expandedFaq === index && (
                      <div className="p-3 bg-miun-card/30 border-t border-miun-border/20">
                        <p className="text-miun-text-secondary text-sm leading-relaxed">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Location */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-1 h-5 bg-gradient-to-b from-orange-500 to-pink-500 rounded-full"></div>
            Onde você estará
          </h2>
          <div className="bg-miun-card/30 rounded-xl h-48 flex items-center justify-center mb-4 border border-miun-border/20">
            <div className="text-center text-miun-text-secondary">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-3 border border-orange-500/30">
                <MapPin className="w-8 h-8 text-orange-400" />
              </div>
              <p className="text-sm">Mapa da localização</p>
            </div>
          </div>
          <p className="text-miun-text-secondary mb-3">{business.address}</p>
          <Button variant="outline" className="w-full border-miun-border text-white hover:bg-miun-card/50">
            <Navigation className="w-4 h-4 mr-2" />
            Abrir no mapa
          </Button>
        </div>

        {/* Contact Information Cards */}
        <div className="grid grid-cols-1 gap-3 mb-20">
          {business.phone && (
            <div className="bg-miun-card/30 rounded-xl p-4 border border-miun-border/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-full flex items-center justify-center border border-orange-500/30">
                    <Phone className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Contato</p>
                    <p className="text-miun-text-secondary text-sm">{business.phone}</p>
                  </div>
                </div>
                <Button size="sm" className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white border-0">
                  Ligar
                </Button>
              </div>
            </div>
          )}
          
          {business.website && (
            <div className="bg-miun-card/30 rounded-xl p-4 border border-miun-border/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-full flex items-center justify-center border border-orange-500/30">
                    <Globe className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Website</p>
                    <p className="text-miun-text-secondary text-sm">Visitar site oficial</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="border-miun-border text-white hover:bg-miun-card/50">
                  Acessar
                </Button>
              </div>
            </div>
          )}
          
          {business.instagram && (
            <div className="bg-miun-card/30 rounded-xl p-4 border border-miun-border/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-full flex items-center justify-center border border-orange-500/30">
                    <Instagram className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Instagram</p>
                    <p className="text-miun-text-secondary text-sm">Ver no Instagram</p>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="border-miun-border text-white hover:bg-miun-card/50"
                  onClick={() => {
                    if (!business.instagram) return;
                    const instagramUrl = business.instagram.startsWith('@') 
                      ? `https://instagram.com/${business.instagram.substring(1)}`
                      : business.instagram.startsWith('http') 
                      ? business.instagram
                      : `https://instagram.com/${business.instagram}`;
                    window.open(instagramUrl, '_blank');
                  }}
                >
                  Ver
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fixed Bottom Action Bar - Design Premium */}
      <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-gray-800 z-50">
        <div className="px-6 py-4 max-w-md mx-auto">
          {/* Pricing and Rating Row */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex flex-col">
              {business.priceRange && (
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-2xl font-bold text-white">{business.priceRange}</span>
                  <span className="text-gray-400 text-sm ml-1">faixa de preço</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-orange-500 fill-current" />
                <span className="font-semibold text-white text-sm">{averageRating.toFixed(1)}</span>
                <span className="text-gray-400 text-sm ml-1">{reviews.length} avaliações</span>
              </div>
            </div>
          </div>
          
          {/* Main Action Buttons */}
          <div className="flex gap-3 mb-4">
            <Button 
              onClick={() => setIsFavorited(!isFavorited)}
              variant="outline" 
              className="flex items-center justify-center bg-transparent border-gray-600 text-white hover:bg-gray-800 px-5 py-3 rounded-xl transition-all"
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
              <span className="ml-2 font-medium">Adicionar aos favoritos</span>
            </Button>
            
            <Button className="flex-1 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg border-0 transition-all">
              <Calendar className="w-5 h-5 mr-2" />
              Fazer reserva
            </Button>
          </div>
          
          {/* Secondary Actions Row */}
          <div className="flex justify-center gap-8">
            {business.phone && (
              <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800 p-3 rounded-xl transition-all">
                <Phone className="w-6 h-6" />
              </Button>
            )}
            <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800 p-3 rounded-xl transition-all">
              <Share className="w-6 h-6" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800 p-3 rounded-xl transition-all">
              <Calendar className="w-6 h-6" />
            </Button>
            <Button 
              onClick={() => setShowReviewForm(true)}
              variant="ghost" 
              size="sm" 
              className="text-gray-300 hover:text-white hover:bg-gray-800 p-3 rounded-xl transition-all"
            >
              <MessageCircle className="w-6 h-6" />
            </Button>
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
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-end justify-center z-50">
          <div className="bg-gradient-to-br from-miun-card to-miun-card/90 rounded-t-xl w-full max-h-[90vh] overflow-y-auto border-t border-miun-border/30">
            <div className="p-4 border-b border-miun-border/30">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Avaliar este lugar</h2>
                <Button variant="ghost" onClick={() => setShowReviewForm(false)} className="text-white hover:bg-miun-card/50">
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
                  refetchUserReview();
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