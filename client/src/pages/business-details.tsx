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
  BadgeCheck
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
import { X } from 'lucide-react';

/**
 * MODELO PADRÃO UNIVERSAL - Página de Detalhes do Negócio
 * 
 * Esta é a estrutura padronizada para TODOS os negócios na plataforma.
 * 
 * SEÇÕES DO TEMPLATE (em ordem):
 * 1. Hero - Galeria de fotos + CTA principal
 * 2. Informações básicas - Título, categoria, avaliações, localização
 * 3. Descrição - Sobre o negócio
 * 4. Comodidades - Lista de amenities (se configurado)
 * 5. Avaliações - Sistema de reviews
 * 6. Informações do Proprietário - Host info + contato
 * 7. Políticas - Regras e políticas (se configurado)
 * 8. FAQ - Perguntas frequentes (se configurado)
 * 9. Localização - Mapa e detalhes do local
 * 10. Sidebar - Ações principais (reserva, contato, favoritar)
 * 
 * CARACTERÍSTICAS:
 * - Design responsivo (mobile-first)
 * - Renderização condicional baseada em dados disponíveis
 * - Integração completa com dashboard "Meu negócio"
 * - Esquema de cores Miun (gradientes orange/pink)
 * - Interações premium com hover effects
 * 
 * IMPORTANTE: Qualquer mudança neste template afeta TODOS os negócios!
 */
export default function BusinessDetails() {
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
  const [showPolicy, setShowPolicy] = useState(false);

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

  // PADRONIZAÇÃO UNIVERSAL: Mapeamento dinâmico de comodidades
  // Todas as amenities são configuradas via dashboard "Meu negócio"
  // REGRA: Sempre usar ícones consistentes para amenities similares
  const amenities = business?.amenities?.map(amenity => {
    // Map amenity names to icons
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

  // PADRONIZAÇÃO UNIVERSAL: FAQs dinâmicas
  // Todas as FAQs são gerenciadas via dashboard "Meu negócio"
  // REGRA: Exibir apenas se configurado pelo proprietário
  const faqs = business?.faqs || [];

  // PADRONIZAÇÃO UNIVERSAL: Políticas dinâmicas  
  // Todas as políticas são gerenciadas via dashboard "Meu negócio"
  // REGRA: Renderizar apenas políticas com conteúdo configurado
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

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      
      {/* Header with back button - Otimizado para mobile */}
      <div className="sticky top-16 z-40 bg-black/95 backdrop-blur-sm border-b border-miun-border/30 px-4 md:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/')}
            className="flex items-center gap-2 text-white hover:text-orange-200 p-2 md:px-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Voltar</span>
          </Button>
          
          <div className="flex items-center gap-1 md:gap-2">
            <Button variant="ghost" size="sm" className="flex items-center gap-1 md:gap-2 text-white hover:text-orange-200 p-2 md:px-3">
              <Share className="w-4 h-4" />
              <span className="hidden sm:inline">Compartilhar</span>
            </Button>
            <Button variant="ghost" size="sm" className="flex items-center gap-1 md:gap-2 text-white hover:text-orange-200 p-2 md:px-3">
              <Heart className="w-4 h-4" />
              <span className="hidden sm:inline">Salvar</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6">
        {/* Photo Gallery - Otimizada para mobile */}
        <div className="mb-6 md:mb-8">
          {photos.length > 0 ? (
            <>
              {/* Mobile: Single photo with navigation */}
              <div className="block md:hidden">
                <div className="relative h-64 rounded-xl overflow-hidden">
                  <img
                    src={photos[currentPhotoIndex]}
                    alt={business.name}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Photo navigation dots */}
                  {photos.length > 1 && (
                    <>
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
                      
                      {/* Navigation arrows */}
                      {currentPhotoIndex > 0 && (
                        <button
                          onClick={() => setCurrentPhotoIndex(currentPhotoIndex - 1)}
                          className="absolute left-2 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                      )}
                      {currentPhotoIndex < photos.length - 1 && (
                        <button
                          onClick={() => setCurrentPhotoIndex(currentPhotoIndex + 1)}
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                  
                  {/* Ver todas as fotos - Mobile */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm border-miun-border text-white hover:bg-miun-card/50 text-xs px-2 py-1"
                    onClick={() => setShowAllPhotos(true)}
                  >
                    <Grid3X3 className="w-3 h-3 mr-1" />
                    {photos.length} fotos
                  </Button>
                </div>
              </div>

              {/* Desktop: Grid layout */}
              <div className="hidden md:block">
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
              </div>
            </>
          ) : (
            <div className="h-64 md:h-96 bg-miun-card/30 rounded-xl flex items-center justify-center border border-miun-border/20">
              <div className="text-center text-miun-text-secondary">
                <Camera className="w-8 h-8 md:w-12 md:h-12 mx-auto mb-2" />
                <p className="text-sm md:text-base">Nenhuma foto disponível</p>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6 md:space-y-8">
            {/* Title and basic info - Otimizada para mobile */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge variant="secondary" className="bg-gradient-to-r from-orange-500/20 to-pink-500/20 text-orange-300 border border-orange-500/30 text-xs md:text-sm">
                  {business.categoryName || 'Categoria'}
                </Badge>
                {business.isVerified && (
                  <Badge variant="secondary" className="bg-green-500/20 text-green-300 border border-green-500/30 flex items-center gap-1 text-xs md:text-sm">
                    <Shield className="w-3 h-3" />
                    Verificado
                  </Badge>
                )}
              </div>
              
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-3 leading-tight">{business.name}</h1>
              
              {/* Mobile: Stack info vertically */}
              <div className="space-y-2 md:space-y-0 md:flex md:items-center md:gap-4 text-sm text-miun-text-secondary">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-orange-500 fill-current" />
                  <span className="font-medium text-white">{averageRating.toFixed(1)}</span>
                  <span className="hidden md:inline">·</span>
                  <span className="underline cursor-pointer hover:text-orange-300 ml-1 md:ml-0">
                    {reviews.length} avaliações
                  </span>
                </div>
                <span className="hidden md:inline">·</span>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{business.neighborhood}, {business.city}</span>
                </div>
              </div>
            </div>

            {/* Description - Otimizada para mobile */}
            <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 md:p-6 border border-miun-border/30">
              <h2 className="text-lg md:text-xl font-semibold mb-4 text-white">Sobre este lugar</h2>
              <p className="text-miun-text-secondary leading-relaxed text-sm md:text-base">{business.description}</p>
            </div>

            {/* Amenities - Otimizado para mobile */}
            <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 md:p-6 border border-miun-border/30">
              <h2 className="text-lg md:text-xl font-semibold mb-4 text-white">O que este lugar oferece</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {amenities.slice(0, showAllAmenities ? amenities.length : 6).map((amenity, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-miun-card/40 border border-miun-border/20 rounded-lg hover:border-miun-border/40 transition-all group">
                    <amenity.icon className="w-5 h-5 text-orange-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-miun-text-secondary text-sm md:text-base block truncate">{amenity.label}</span>
                      <p className="text-xs text-miun-text-secondary/60">{amenity.category}</p>
                    </div>
                  </div>
                ))}
              </div>
              {amenities.length > 6 && (
                <Button
                  variant="outline"
                  onClick={() => setShowAllAmenities(!showAllAmenities)}
                  className="w-full mt-4 border-miun-border text-white hover:bg-miun-card/50 text-sm md:text-base"
                >
                  {showAllAmenities ? 'Ver menos comodidades' : `Mostrar todas as ${amenities.length} comodidades`}
                </Button>
              )}
            </div>

            {/* Working Hours - Otimizado para mobile */}
            {business.workingHours && (
              <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 md:p-6 border border-miun-border/30">
                <h2 className="text-lg md:text-xl font-semibold mb-4 text-white">Horário de funcionamento</h2>
                <div className="bg-miun-card/40 rounded-lg p-3 md:p-4 border border-miun-border/20">
                  <pre className="text-xs md:text-sm text-miun-text-secondary whitespace-pre-wrap">{business.workingHours}</pre>
                </div>
              </div>
            )}

            {/* Reviews Section - Otimizada para mobile */}
            <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 md:p-6 border border-miun-border/30">
              <div className="flex items-center gap-2 mb-4 md:mb-6">
                <Star className="w-5 h-5 md:w-6 md:h-6 text-orange-500 fill-current" />
                <h2 className="text-lg md:text-xl font-semibold text-white">
                  {averageRating.toFixed(1)} · {reviews.length} avaliações
                </h2>
              </div>

              {reviews.length > 0 ? (
                <div className="space-y-4 md:space-y-6">
                  {reviews.slice(0, showAllReviews ? reviews.length : 6).map((review) => (
                    <div key={review.id} className="flex gap-3 md:gap-4 p-3 md:p-4 bg-miun-card/40 rounded-lg border border-miun-border/20 hover:border-miun-border/40 transition-all">
                      <div className="flex-shrink-0">
                        {review.userProfilePicture ? (
                          <img
                            src={review.userProfilePicture}
                            alt={review.userName || 'Usuário'}
                            className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover border-2 border-orange-500/30"
                          />
                        ) : (
                          <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm md:text-base">
                            {(review.userName || 'U')[0].toUpperCase()}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1">
                          <span className="font-medium text-white text-sm md:text-base truncate">{review.userName || 'Usuário'}</span>
                          <span className="text-miun-text-secondary text-xs md:text-sm">
                            {review.createdAt ? new Date(review.createdAt).toLocaleDateString('pt-BR', { 
                              year: 'numeric', month: 'long' 
                            }) : ''}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 md:w-4 md:h-4 ${
                                i < review.rating
                                  ? "text-orange-500 fill-current"
                                  : "text-miun-text-secondary/30"
                              }`}
                            />
                          ))}
                        </div>
                        
                        {review.userBio && (
                          <p className="text-miun-text-secondary/80 text-xs md:text-sm mb-2 italic">{review.userBio}</p>
                        )}
                        
                        {review.comment && (
                          <p className="text-miun-text-secondary leading-relaxed text-sm md:text-base">{review.comment}</p>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {reviews.length > 6 && (
                    <Button
                      variant="outline"
                      onClick={() => setShowAllReviews(!showAllReviews)}
                      className="w-full mt-4 border-miun-border text-white hover:bg-miun-card/50 text-sm md:text-base"
                    >
                      {showAllReviews ? 'Ver menos avaliações' : `Mostrar todas as ${reviews.length} avaliações`}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 md:py-12 bg-miun-card/40 rounded-lg border border-miun-border/20">
                  <Star className="w-10 h-10 md:w-12 md:h-12 text-orange-400 mx-auto mb-3 md:mb-4" />
                  <h3 className="text-base md:text-lg font-medium text-white mb-2">Ainda não há avaliações</h3>
                  <p className="text-miun-text-secondary text-sm md:text-base">Seja o primeiro a avaliar este lugar!</p>
                </div>
              )}
            </div>

            {/* Host/Owner Info - Otimizada para mobile */}
            {business?.hostInfo && (
              <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 md:p-6 border border-miun-border/30">
                <h2 className="text-lg md:text-xl font-semibold mb-4 text-white">Conheça o proprietário</h2>
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <div className="w-14 h-14 md:w-16 md:h-16 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white text-lg md:text-xl font-bold flex-shrink-0 mx-auto sm:mx-0">
                    {business.hostInfo.name ? business.hostInfo.name[0] : business.name[0]}
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                      <h3 className="text-base md:text-lg font-semibold text-white">
                        {business.hostInfo.name || 'Administrador'}
                      </h3>
                      {business.hostInfo.isSuperhostEligible && (
                        <Badge className="bg-green-500/20 text-green-300 border border-green-500/30 flex items-center gap-1 justify-center sm:justify-start text-xs">
                          <Crown className="w-3 h-3" />
                          Superhost
                        </Badge>
                      )}
                    </div>
                    {business.hostInfo.bio && (
                      <p className="text-miun-text-secondary mb-3 text-sm md:text-base">
                        {business.hostInfo.bio}
                      </p>
                    )}
                    <div className="grid grid-cols-3 gap-2 md:gap-4 text-center">
                      <div>
                        <div className="text-base md:text-lg font-bold text-white">{averageRating.toFixed(1)}</div>
                        <div className="text-xs text-miun-text-secondary">Avaliação</div>
                      </div>
                      <div>
                        <div className="text-base md:text-lg font-bold text-white">{reviews.length}</div>
                        <div className="text-xs text-miun-text-secondary">Avaliações</div>
                      </div>
                      <div>
                        <div className="text-base md:text-lg font-bold text-white">
                          {business.hostInfo.experienceYears || '1+'}
                        </div>
                        <div className="text-xs text-miun-text-secondary">Anos</div>
                      </div>
                    </div>
                    
                    <Button variant="outline" className="w-full mt-4 border-miun-border text-white hover:bg-miun-card/50 text-sm md:text-base">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Entrar em contato
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Policies - Otimizada para mobile */}
            {policies.length > 0 && (
              <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 md:p-6 border border-miun-border/30">
                <h2 className="text-lg md:text-xl font-semibold mb-4 text-white">Políticas e regras</h2>
                <div className="space-y-3 md:space-y-4">
                  {policies.map((policy, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-miun-card/40 border border-miun-border/20 rounded-lg">
                      <policy.icon className="w-4 h-4 md:w-5 md:h-5 text-orange-400 mt-0.5 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <h4 className="font-medium text-white mb-1 text-sm md:text-base">{policy.title}</h4>
                        <p className="text-xs md:text-sm text-miun-text-secondary leading-relaxed">{policy.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => setShowPolicy(true)}
                  className="w-full mt-4 border-miun-border text-white hover:bg-miun-card/50 text-sm md:text-base"
                >
                  Ver política completa
                </Button>
              </div>
            )}

            {/* FAQ - Otimizada para mobile */}
            {faqs.length > 0 && (
              <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 md:p-6 border border-miun-border/30">
                <h2 className="text-lg md:text-xl font-semibold mb-4 text-white">Perguntas frequentes</h2>
                <div className="space-y-2 md:space-y-3">
                  {faqs.map((faq, index) => (
                    <div key={index} className="border border-miun-border/20 rounded-lg overflow-hidden">
                      <button
                        onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                        className="w-full text-left p-3 md:p-4 bg-miun-card/40 hover:bg-miun-card/60 transition-all flex items-center justify-between"
                      >
                        <span className="font-medium text-white text-sm md:text-base pr-2">{faq.question}</span>
                        {expandedFaq === index ? (
                          <ChevronUp className="w-4 h-4 text-orange-400 flex-shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-orange-400 flex-shrink-0" />
                        )}
                      </button>
                      {expandedFaq === index && (
                        <div className="p-3 md:p-4 bg-miun-card/20 border-t border-miun-border/20">
                          <p className="text-miun-text-secondary text-sm md:text-base leading-relaxed">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location - Otimizada para mobile */}
            <div className="bg-gradient-to-br from-miun-card/60 to-miun-card/30 backdrop-blur-xl rounded-xl p-4 md:p-6 border border-miun-border/30 mb-20 lg:mb-0">
              <h2 className="text-lg md:text-xl font-semibold mb-4 text-white">Onde você estará</h2>
              <div className="bg-miun-card/40 rounded-lg h-48 md:h-64 flex items-center justify-center mb-4 border border-miun-border/20">
                <div className="text-center text-miun-text-secondary">
                  <MapPin className="w-6 h-6 md:w-8 md:h-8 mx-auto mb-2 text-orange-400" />
                  <p className="text-sm md:text-base">Mapa da localização</p>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-miun-text-secondary text-sm md:text-base">{business.address}</p>
                <div className="p-3 bg-miun-card/40 rounded-lg border border-miun-border/20">
                  <h4 className="font-medium text-white mb-2 text-sm md:text-base">Sobre a localização</h4>
                  <p className="text-xs md:text-sm text-miun-text-secondary leading-relaxed">
                    Localizado no coração de {business.neighborhood}, este estabelecimento oferece fácil acesso a transporte público, 
                    restaurantes e pontos turísticos da região. A área é conhecida por sua segurança e movimento durante todo o dia.
                  </p>
                </div>
                <Button variant="outline" className="w-full border-miun-border text-white hover:bg-miun-card/50 text-sm md:text-base">
                  <Navigation className="w-4 h-4 mr-2" />
                  Abrir no mapa
                </Button>
              </div>
            </div>
          </div>

          {/* Sidebar - Otimizada para mobile */}
          <div className="lg:col-span-1">
            {/* Mobile: Fixed bottom bar */}
            <div className="lg:hidden fixed bottom-20 left-0 right-0 z-30 p-4">
              <div className="bg-gradient-to-r from-miun-card/95 to-miun-card/90 backdrop-blur-xl rounded-xl border border-miun-border/30 shadow-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  {business.priceRange && (
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-white">{business.priceRange}</span>
                      <span className="text-miun-text-secondary text-sm">faixa</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="w-4 h-4 text-orange-500 fill-current" />
                    <span className="font-medium text-white">{averageRating.toFixed(1)}</span>
                    <span className="text-miun-text-secondary">({reviews.length})</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <Button className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-medium text-sm">
                    <Calendar className="w-4 h-4 mr-1" />
                    Reservar
                  </Button>
                  
                  {business.phone ? (
                    <Button variant="outline" className="border-miun-border text-white hover:bg-miun-card/50 text-sm">
                      <Phone className="w-4 h-4 mr-1" />
                      Ligar
                    </Button>
                  ) : (
                    <Button variant="outline" className="border-miun-border text-white hover:bg-miun-card/50 text-sm">
                      <Heart className="w-4 h-4 mr-1" />
                      Favoritos
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Desktop: Traditional sticky sidebar */}
            <div className="hidden lg:block sticky top-32">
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
                    <Button className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-medium">
                      <Calendar className="w-4 h-4 mr-2" />
                      Fazer reserva
                    </Button>
                    
                    {business.phone && (
                      <Button variant="outline" className="w-full justify-start border-miun-border text-white hover:bg-miun-card/50">
                        <Phone className="w-4 h-4 mr-3" />
                        Contato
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
                    
                    <Button variant="outline" className="w-full justify-start border-miun-border text-white hover:bg-miun-card/50">
                      <Calendar className="w-4 h-4 mr-3" />
                      Eventos
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="w-full justify-start border-miun-border text-white hover:bg-miun-card/50"
                      onClick={() => setShowReviewForm(true)}
                    >
                      <MessageCircle className="w-4 h-4 mr-3" />
                      {userReview ? "Editar avaliação" : "Avaliar este lugar"}
                    </Button>
                  </div>

                  <Button variant="outline" className="w-full border-miun-border text-white hover:bg-miun-card/50 flex items-center justify-center gap-2">
                    <Heart className="w-4 h-4" />
                    Adicionar aos favoritos
                  </Button>

                  <div className="mt-4 pt-4 border-t border-miun-border/30 space-y-3">
                    <div className="flex items-center gap-2 text-sm text-miun-text-secondary hover:text-orange-300 cursor-pointer transition-colors">
                      <Share className="w-4 h-4" />
                      <span>Compartilhar</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-miun-text-secondary hover:text-orange-300 cursor-pointer transition-colors">
                      <Bookmark className="w-4 h-4" />
                      <span>Salvar na lista</span>
                    </div>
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

      {/* Policy Modal */}
      {showPolicy && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-miun-card/90 to-miun-card/70 backdrop-blur-xl rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-miun-border/30">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Políticas completas</h2>
                <Button variant="ghost" onClick={() => setShowPolicy(false)} className="text-white hover:bg-miun-card/50">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="space-y-6">
                {business?.policies?.cancellationPolicy && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-3">Política de Cancelamento</h3>
                    <p className="text-miun-text-secondary leading-relaxed">
                      {business.policies.cancellationPolicy}
                    </p>
                  </div>
                )}
                
                {business?.policies?.houseRules && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-3">Regras da Casa</h3>
                    <p className="text-miun-text-secondary leading-relaxed whitespace-pre-wrap">
                      {business.policies.houseRules}
                    </p>
                  </div>
                )}
                
                {business?.policies?.safetyPolicy && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-3">Política de Segurança</h3>
                    <p className="text-miun-text-secondary leading-relaxed">
                      {business.policies.safetyPolicy}
                    </p>
                  </div>
                )}

                {business?.policies?.agePolicy && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-3">Política de Idade</h3>
                    <p className="text-miun-text-secondary leading-relaxed">
                      {business.policies.agePolicy}
                    </p>
                  </div>
                )}

                {(!business?.policies?.cancellationPolicy && !business?.policies?.houseRules && !business?.policies?.safetyPolicy && !business?.policies?.agePolicy) && (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-orange-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">Políticas não configuradas</h3>
                    <p className="text-miun-text-secondary">O proprietário ainda não configurou as políticas para este estabelecimento.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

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