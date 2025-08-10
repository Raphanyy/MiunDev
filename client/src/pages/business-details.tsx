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
  Calendar,
  DollarSign,
  User,
  Mail,
  Building,
  MessageCircle,
  Shield,
  Wifi,
  Car,
  Coffee,
  Utensils,
  CreditCard,
  Users,
  FileText,
  UserCheck,
  Crown,
  Activity,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Navigation,
  Eye,
  Check,
  X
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

/**
 * VERSÃO WEB (DESKTOP) - Página de Detalhes do Negócio
 * 
 * Layout tradicional de duas colunas com sidebar lateral
 * Interface otimizada para desktop e tablets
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
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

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
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex items-center justify-center h-[50vh]">
          <div className="text-white">Carregando...</div>
        </div>
        <BottomNavigation />
        <Footer />
      </div>
    );
  }

  const photos = business.photos || [];
  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  const handleReviewSuccess = () => {
    setShowReviewForm(false);
    refetchReviews();
    refetchUserReview();
  };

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

  const faqs = (business?.faqs as Array<{question: string, answer: string}>) || [];

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      
      <div className="pt-16">
        {/* Hero Section with Airbnb-style Photo Grid */}
        <div className="relative h-[60vh] bg-gradient-to-br from-miun-card to-miun-background">
          {photos.length > 0 ? (
            <div className="max-w-7xl mx-auto h-full px-4 py-4">
              <div className="h-full grid grid-cols-4 gap-3">
                {/* Main Large Photo - Perfeitamente alinhada */}
                <div className="col-span-2 relative overflow-hidden rounded-2xl">
                  <img
                    src={photos[0]}
                    alt={business.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300 cursor-pointer"
                    onClick={() => setShowAllPhotos(true)}
                  />
                  <div className="absolute inset-0 bg-black/20 hover:bg-black/10 transition-colors" />
                </div>
                
                {/* Grid of 4 Smaller Photos - Alinhadas perfeitamente */}
                <div className="col-span-2 grid grid-cols-2 gap-3 h-full">
                  {photos.slice(1, 5).map((photo, index) => (
                    <div key={index} className="relative overflow-hidden rounded-2xl">
                      <img
                        src={photo}
                        alt={`${business.name} - Foto ${index + 2}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300 cursor-pointer"
                        onClick={() => {
                          setCurrentPhotoIndex(index + 1);
                          setShowAllPhotos(true);
                        }}
                      />
                      <div className="absolute inset-0 bg-black/20 hover:bg-black/10 transition-colors" />
                      
                      {/* Show More Photos Overlay on Last Photo */}
                      {index === 3 && photos.length > 5 && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-2xl">
                          <div className="text-white text-center">
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2 backdrop-blur-sm">
                              <Eye className="w-5 h-5" />
                            </div>
                            <span className="text-sm font-bold">+{photos.length - 5} fotos</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {/* Fill empty slots if less than 5 photos */}
                  {photos.length < 5 && [...Array(5 - photos.length)].map((_, index) => (
                    <div key={`empty-${index}`} className="bg-miun-background/50 rounded-2xl flex items-center justify-center border border-miun-border/30">
                      <Building className="w-12 h-12 text-miun-text-secondary/50" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center bg-gradient-to-br from-miun-card to-miun-background rounded-xl">
              <div className="text-center">
                <Building className="w-24 h-24 text-miun-text-secondary mx-auto mb-4" />
                <p className="text-miun-text-secondary">Nenhuma foto disponível</p>
              </div>
            </div>
          )}
          
          {/* Action Buttons - Posicionados corretamente */}
          <div className="absolute top-8 right-8 flex gap-3">
            <Button
              variant="outline"
              size="icon"
              className="bg-black/70 border-white/20 text-white hover:bg-black/80 backdrop-blur-sm shadow-lg"
              onClick={() => setIsFavorited(!isFavorited)}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="bg-black/70 border-white/20 text-white hover:bg-black/80 backdrop-blur-sm shadow-lg"
            >
              <Share className="w-4 h-4" />
            </Button>
            {photos.length > 1 && (
              <Button
                variant="outline"
                className="bg-black/70 border-white/20 text-white hover:bg-black/80 backdrop-blur-sm shadow-lg px-4 py-2"
                onClick={() => setShowAllPhotos(true)}
              >
                <Eye className="w-4 h-4 mr-2" />
                Mostrar todas ({photos.length})
              </Button>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Business Header */}
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-white mb-2">{business.name}</h1>
                    <div className="flex items-center gap-4 text-miun-text-secondary">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-orange-500 fill-current" />
                        <span className="font-medium text-white">{averageRating.toFixed(1)}</span>
                        <span>({reviews.length} avaliações)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{business.neighborhood}, {business.city}</span>
                      </div>
                    </div>
                  </div>
                  {business.isVerified && (
                    <Badge className="bg-green-500/20 text-green-300 border border-green-500/30">
                      <Shield className="w-3 h-3 mr-1" />
                      Verificado
                    </Badge>
                  )}
                </div>

                {business.categoryName && (
                  <Badge variant="outline" className="border-miun-border text-miun-text-secondary">
                    {business.categoryName}
                  </Badge>
                )}
              </div>

              {/* Description */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white">Sobre este lugar</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-miun-text-secondary leading-relaxed">{business.description}</p>
                </CardContent>
              </Card>

              {/* Amenities */}
              {amenities.length > 0 && (
                <Card className="bg-miun-card border-miun-border">
                  <CardHeader>
                    <CardTitle className="text-white">O que este lugar oferece</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {amenities.map((amenity, index) => {
                        const IconComponent = amenity.icon;
                        return (
                          <div key={index} className="flex items-center gap-3 p-3 bg-miun-background rounded-lg border border-miun-border/50">
                            <IconComponent className="w-5 h-5 text-orange-400" />
                            <span className="text-miun-text-secondary text-sm">{amenity.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Working Hours */}
              {business.workingHours && (
                <Card className="bg-miun-card border-miun-border">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Horário de funcionamento
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-miun-text-secondary whitespace-pre-wrap font-sans">{String(business.workingHours)}</pre>
                  </CardContent>
                </Card>
              )}

              {/* Reviews */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-orange-500 fill-current" />
                      {averageRating.toFixed(1)} · {reviews.length} avaliações
                    </div>
                    <Button
                      onClick={() => setShowReviewForm(true)}
                      className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white"
                    >
                      <Star className="w-4 h-4 mr-2" />
                      {userReview ? 'Editar avaliação' : 'Nova avaliação'}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {reviews.length > 0 ? (
                    <div className="space-y-6">
                      {reviews.slice(0, showAllReviews ? reviews.length : 3).map((review) => (
                        <div key={review.id} className="flex gap-4">
                          <div className="flex-shrink-0">
                            {review.userProfilePicture ? (
                              <img
                                src={review.userProfilePicture}
                                alt={review.userName || 'Usuário'}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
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
                            
                            {review.comment && (
                              <p className="text-miun-text-secondary">{review.comment}</p>
                            )}
                          </div>
                        </div>
                      ))}
                      
                      {reviews.length > 3 && (
                        <Button
                          variant="outline"
                          onClick={() => setShowAllReviews(!showAllReviews)}
                          className="w-full border-miun-border text-white hover:bg-miun-card"
                        >
                          {showAllReviews ? 'Ver menos' : `Mostrar todas (${reviews.length})`}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Star className="w-12 h-12 text-miun-text-secondary mx-auto mb-4" />
                      <h3 className="font-medium text-white mb-2">Ainda não há avaliações</h3>
                      <p className="text-miun-text-secondary mb-4">Seja o primeiro a avaliar este lugar!</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Host Info */}
              {business?.hostInfo && (
                <Card className="bg-miun-card border-miun-border">
                  <CardHeader>
                    <CardTitle className="text-white">Conheça o proprietário</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {(business.hostInfo as any)?.name ? (business.hostInfo as any).name[0] : business.name[0]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-white text-lg">
                            {(business.hostInfo as any)?.name || 'Administrador'}
                          </h3>
                          {(business.hostInfo as any)?.isSuperhostEligible && (
                            <Badge className="bg-green-500/20 text-green-300 border border-green-500/30">
                              <Crown className="w-3 h-3 mr-1" />
                              Superhost
                            </Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-miun-background rounded-lg">
                          <div className="text-center">
                            <div className="text-xl font-bold text-white">{averageRating.toFixed(1)}</div>
                            <div className="text-sm text-miun-text-secondary">Avaliação</div>
                          </div>
                          <div className="text-center">
                            <div className="text-xl font-bold text-white">{reviews.length}</div>
                            <div className="text-sm text-miun-text-secondary">Avaliações</div>
                          </div>
                          <div className="text-center">
                            <div className="text-xl font-bold text-white">
                              {(business.hostInfo as any)?.experienceYears || '1+'}
                            </div>
                            <div className="text-sm text-miun-text-secondary">Anos</div>
                          </div>
                        </div>
                        
                        {(business.hostInfo as any)?.bio && (
                          <p className="text-miun-text-secondary mb-4">{(business.hostInfo as any).bio}</p>
                        )}
                        
                        <Button className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white">
                          <MessageCircle className="w-4 h-4 mr-2" />
                          Entrar em contato
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Policies */}
              {policies.length > 0 && (
                <Card className="bg-miun-card border-miun-border">
                  <CardHeader>
                    <CardTitle className="text-white">Políticas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {policies.map((policy, index) => {
                        const IconComponent = policy.icon;
                        return (
                          <div key={index} className="flex items-start gap-3 p-4 bg-miun-background rounded-lg border border-miun-border/50">
                            <IconComponent className="w-5 h-5 text-orange-400 mt-0.5" />
                            <div>
                              <h4 className="font-medium text-white mb-1">{policy.title}</h4>
                              <p className="text-miun-text-secondary text-sm">{policy.description}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* FAQ */}
              {faqs.length > 0 && (
                <Card className="bg-miun-card border-miun-border">
                  <CardHeader>
                    <CardTitle className="text-white">Perguntas frequentes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {faqs.map((faq: {question: string, answer: string}, index: number) => (
                        <div key={index} className="border border-miun-border/50 rounded-lg overflow-hidden">
                          <button
                            onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                            className="w-full text-left p-4 bg-miun-background hover:bg-miun-card transition-colors flex items-center justify-between"
                          >
                            <span className="font-medium text-white">{faq.question}</span>
                            {expandedFaq === index ? (
                              <ChevronUp className="w-5 h-5 text-orange-400" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-orange-400" />
                            )}
                          </button>
                          {expandedFaq === index && (
                            <div className="p-4 bg-miun-card border-t border-miun-border/50">
                              <p className="text-miun-text-secondary">{faq.answer}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Location */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Localização
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-miun-text-secondary">{business.address}</p>
                    <div className="h-64 bg-miun-background rounded-lg flex items-center justify-center border border-miun-border/50">
                      <div className="text-center">
                        <Navigation className="w-12 h-12 text-miun-text-secondary mx-auto mb-2" />
                        <p className="text-miun-text-secondary">Mapa em breve</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                {/* Booking Card */}
                <Card className="bg-gradient-to-br from-miun-card/80 to-miun-card/40 backdrop-blur-xl border border-miun-border/40 shadow-xl">
                  <CardContent className="p-6">
                    <div className="space-y-5">
                      {/* Price and Rating */}
                      <div className="text-center space-y-2">
                        {business.priceRange && (
                          <div>
                            <span className="text-3xl font-bold text-white bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">
                              {business.priceRange}
                            </span>
                            <p className="text-miun-text-secondary text-sm">faixa de preço</p>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-center gap-2">
                          <div className="flex items-center gap-1">
                            <Star className="w-5 h-5 text-orange-500 fill-current" />
                            <span className="font-bold text-white text-lg">{averageRating.toFixed(1)}</span>
                          </div>
                          <span className="text-miun-text-secondary">·</span>
                          <span className="text-miun-text-secondary">{reviews.length} avaliações</span>
                        </div>
                      </div>
                      
                      {/* Primary CTA */}
                      <Button className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-bold py-4 text-lg shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/40 transform hover:scale-[1.02] transition-all duration-200">
                        <Calendar className="w-5 h-5 mr-2" />
                        Fazer reserva
                      </Button>
                      
                      <Separator className="bg-miun-border/50" />
                      
                      {/* Contact Actions */}
                      <div className="space-y-3">
                        {business.phone && (
                          <Button variant="outline" className="w-full border-miun-border/60 text-white hover:bg-miun-card/50 hover:border-orange-400/50 py-3 transition-all duration-200">
                            <Phone className="w-4 h-4 mr-2" />
                            Entrar em contato
                          </Button>
                        )}
                        
                        {business.website && (
                          <Button variant="outline" className="w-full border-miun-border/60 text-white hover:bg-miun-card/50 hover:border-orange-400/50 py-3 transition-all duration-200">
                            <Globe className="w-4 h-4 mr-2" />
                            Visitar website
                          </Button>
                        )}
                        
                        {business.instagram && (
                          <Button variant="outline" className="w-full border-miun-border/60 text-white hover:bg-miun-card/50 hover:border-orange-400/50 py-3 transition-all duration-200">
                            <Instagram className="w-4 h-4 mr-2" />
                            Ver eventos
                          </Button>
                        )}
                        
                        <Button 
                          onClick={() => setIsFavorited(!isFavorited)}
                          variant="outline" 
                          className="w-full border-miun-border/60 text-white hover:bg-miun-card/50 hover:border-pink-400/50 py-3 transition-all duration-200"
                        >
                          <Heart className={`w-4 h-4 mr-2 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                          {isFavorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                        </Button>
                      </div>
                      
                      {/* Additional Actions */}
                      <div className="pt-3 border-t border-miun-border/30">
                        <div className="grid grid-cols-2 gap-2">
                          <Button variant="ghost" size="sm" className="text-miun-text-secondary hover:text-white hover:bg-miun-card/50">
                            <Share className="w-4 h-4 mr-2" />
                            Compartilhar
                          </Button>
                          <Button 
                            onClick={() => setShowReviewForm(true)}
                            variant="ghost" 
                            size="sm" 
                            className="text-miun-text-secondary hover:text-white hover:bg-miun-card/50"
                          >
                            <Star className="w-4 h-4 mr-2" />
                            Avaliar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Contact Info */}
                <Card className="bg-miun-card border-miun-border">
                  <CardHeader>
                    <CardTitle className="text-white">Informações de contato</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {business.phone && (
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-orange-400" />
                        <span className="text-miun-text-secondary">{business.phone}</span>
                      </div>
                    )}
                    
                    {business.email && (
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-orange-400" />
                        <span className="text-miun-text-secondary">{business.email}</span>
                      </div>
                    )}
                    
                    {business.website && (
                      <div className="flex items-center gap-3">
                        <Globe className="w-4 h-4 text-orange-400" />
                        <span className="text-miun-text-secondary">Website</span>
                      </div>
                    )}
                    
                    {business.instagram && (
                      <div 
                        className="flex items-center gap-3 cursor-pointer hover:text-orange-400 transition-colors"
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
                        <Instagram className="w-4 h-4 text-orange-400" />
                        <span className="text-miun-text-secondary">Instagram</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation />
      <Footer />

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
    </div>
  );
}