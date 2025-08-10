import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  BarChart3, 
  Users, 
  Eye, 
  Phone, 
  Globe, 
  Star, 
  MessageCircle, 
  TrendingUp,
  Calendar,
  Settings,
  Bell,
  LogOut,
  Building,
  Heart,
  MousePointer,
  Crown,
  Target,
  Edit,
  Map,
  Camera,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  Upload,
  Share,
  BarChart,
  PieChart,
  Activity,
  Zap,
  Smartphone,
  Mail,
  MapPin,
  Award,
  Briefcase,
  CreditCard,
  Plus,
  Trash2,
  ExternalLink,
  Tag,
  Check,
  X,
  Save,
  RefreshCcw,
  User
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import type { BusinessUser, BusinessMetrics, Business } from '@shared/schema';

export default function BusinessDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Function to refresh data when switching tabs
  const handleTabChange = (tabValue: string) => {
    setActiveTab(tabValue);
    
    // Invalidate and refetch relevant queries based on the tab
    switch (tabValue) {
      case 'overview':
        queryClient.invalidateQueries({ queryKey: ['/api/business/metrics'] });
        queryClient.invalidateQueries({ queryKey: ['/api/business/profile'] });
        break;
      case 'business':
        queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
        queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/categories'] });
        queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
        break;
      case 'reviews':
        queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/reviews'] });
        break;
      case 'promotion':
        queryClient.invalidateQueries({ queryKey: ['/api/business/metrics'] });
        break;
      case 'events':
        // Future: invalidate events queries
        break;
      case 'settings':
        queryClient.invalidateQueries({ queryKey: ['/api/business/profile'] });
        break;
      default:
        break;
    }
  };

  // Manual refresh function for current tab
  const refreshCurrentTab = () => {
    handleTabChange(activeTab); // This will invalidate relevant queries
    toast({
      title: "Atualizado!",
      description: "Dados da seção atualizados com sucesso.",
    });
  };

  const [businessInfo, setBusinessInfo] = useState({
    username: '',
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    cnpj: ''
  });
  const [businessLocation, setBusinessLocation] = useState({
    address: '',
    local: '',
    neighborhood: '',
    city: '',
    state: '',
    zipCode: ''
  });
  const [businessDetails, setBusinessDetails] = useState({
    description: '',
    instagram: '',
    priceRange: '',
    workingHours: ''
  });
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [businessPhotos, setBusinessPhotos] = useState<string[]>([]);
  
  // Extended business details states
  const [businessAmenities, setBusinessAmenities] = useState<string[]>([]);
  const [businessPolicies, setBusinessPolicies] = useState({
    agePolicy: '',
    cancellationPolicy: '',
    houseRules: '',
    safetyPolicy: ''
  });
  const [businessFaqs, setBusinessFaqs] = useState<{question: string; answer: string}[]>([]);
  const [hostInfo, setHostInfo] = useState({
    name: '',
    bio: '',
    experienceYears: 0,
    responseTime: '',
    responseRate: 100,
    isSuperhostEligible: false
  });
  const [locationDetails, setLocationDetails] = useState('');

  // Calculate completion percentage for business profile
  const calculateCompletionPercentage = () => {
    const requiredFields = [
      businessInfo.businessName?.trim(),
      businessInfo.ownerName?.trim(),
      businessInfo.email?.trim(),
      businessInfo.phone?.trim(),
      selectedCategories.length > 0,
      businessLocation.neighborhood?.trim(),
      businessLocation.city?.trim(),
      businessLocation.state?.trim(),
      businessDetails.description?.trim(),
      businessDetails.workingHours?.trim(),
      businessPhotos.length > 0
    ];
    
    const completedFields = requiredFields.filter(field => {
      if (typeof field === 'boolean') return field;
      return field && field.length > 0;
    }).length;
    return (completedFields / requiredFields.length) * 100;
  };

  // Get missing required fields
  const getMissingFields = () => {
    const missing = [];
    if (!businessInfo.businessName?.trim()) missing.push('Nome do Negócio');
    if (!businessInfo.ownerName?.trim()) missing.push('Nome do Proprietário');
    if (!businessInfo.email?.trim()) missing.push('Email');
    if (!businessInfo.phone?.trim()) missing.push('Telefone');
    if (selectedCategories.length === 0) missing.push('Categoria');
    if (!businessLocation.neighborhood?.trim()) missing.push('Bairro');
    if (!businessLocation.city?.trim()) missing.push('Cidade');
    if (!businessLocation.state?.trim()) missing.push('Estado');
    if (!businessDetails.description?.trim()) missing.push('Descrição');
    if (!businessDetails.workingHours?.trim()) missing.push('Horário de Funcionamento');
    if (businessPhotos.length === 0) missing.push('Fotos');
    return missing;
  };

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', '/api/business/auth/logout', {});
    },
    onSuccess: () => {
      // Limpar token do localStorage
      localStorage.removeItem('businessAuthToken');
      toast({
        title: "Logout realizado!",
        description: "Você foi desconectado com sucesso.",
      });
      setLocation('/business-login');
    },
    onError: () => {
      // Mesmo se der erro, limpa o token e redireciona
      localStorage.removeItem('businessAuthToken');
      setLocation('/business-login');
    },
  });

  // Verificar se o token existe ao carregar a página
  useEffect(() => {
    const token = localStorage.getItem('businessAuthToken');
    if (!token) {
      toast({
        title: "Acesso negado",
        description: "Você precisa fazer login para acessar o dashboard.",
        variant: "destructive",
      });
      setLocation('/business-login');
    }
  }, [setLocation, toast]);

  // Fetch business user data
  const { data: businessUser, isLoading: userLoading } = useQuery<BusinessUser>({
    queryKey: ['/api/business/profile'],
  });

  // Fetch business data from dashboard
  const { data: business, isLoading: businessLoading } = useQuery<Business>({
    queryKey: ['/api/business/dashboard/business'],
  });

  // Fetch metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery<BusinessMetrics[]>({
    queryKey: ['/api/business/metrics'],
  });

  // Fetch categories
  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['/api/categories'],
  });

  // Fetch business categories
  const { data: businessCategories, isLoading: businessCategoriesLoading } = useQuery({
    queryKey: ['/api/business/dashboard/categories'],
  });

  // Fetch business reviews
  const { data: businessReviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ['/api/business/dashboard/reviews'],
  });

  // Fetch business amenities
  const { data: savedBusinessAmenities } = useQuery({
    queryKey: ['/api/business/dashboard/amenities'],
  });

  // Fetch business policies
  const { data: savedBusinessPolicies } = useQuery({
    queryKey: ['/api/business/dashboard/policies'],
  });

  // Fetch business FAQ
  const { data: savedBusinessFaq } = useQuery({
    queryKey: ['/api/business/dashboard/faq'],
  });



  // Mutations for dashboard updates
  const updateBusinessInfoMutation = useMutation({
    mutationFn: async (data: typeof businessInfo) => {
      const response = await apiRequest('PUT', '/api/business/dashboard/info', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Informações do negócio atualizadas com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/profile'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar informações. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updateCategoriesMutation = useMutation({
    mutationFn: async (categoryIds: number[]) => {
      const response = await apiRequest('PUT', '/api/business/dashboard/categories', { categoryIds });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Categorias atualizadas com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/categories'] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar categorias. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updateLocationMutation = useMutation({
    mutationFn: async (data: typeof businessLocation) => {
      const response = await apiRequest('PUT', '/api/business/dashboard/location', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Localização atualizada com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar localização. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updateDetailsMutation = useMutation({
    mutationFn: async (data: typeof businessDetails) => {
      const response = await apiRequest('PUT', '/api/business/dashboard/details', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Detalhes atualizados com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar detalhes. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updatePhotosMutation = useMutation({
    mutationFn: async (photos: string[]) => {
      const response = await apiRequest('PUT', '/api/business/dashboard/photos', { photos });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Fotos atualizadas com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar fotos. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  // Extended details mutations
  const updateAmenitiesMutation = useMutation({
    mutationFn: async (amenities: string[]) => {
      const response = await apiRequest('PUT', '/api/business/dashboard/amenities', { amenities });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Amenidades atualizadas com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/amenities'] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar amenidades. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updatePoliciesMutation = useMutation({
    mutationFn: async (policies: any) => {
      const response = await apiRequest('PUT', '/api/business/dashboard/policies', policies);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Políticas atualizadas com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/policies'] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar políticas. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updateFaqMutation = useMutation({
    mutationFn: async (faqs: Array<{question: string, answer: string}>) => {
      const response = await apiRequest('PUT', '/api/business/dashboard/faq', { faqs });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "FAQ atualizado com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/faq'] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar FAQ. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updateProprietorMutation = useMutation({
    mutationFn: async (hostInfo: any) => {
      const response = await apiRequest('PUT', '/api/business/dashboard/proprietor', hostInfo);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Informações do proprietário atualizadas com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar informações do proprietário. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  // Single save mutation for all business data
  const saveAllMutation = useMutation({
    mutationFn: async () => {
      console.log('=== SALVANDO TODOS OS DADOS DO NEGÓCIO ===');
      console.log('Business Info:', businessInfo);
      console.log('Business Location:', businessLocation);
      console.log('Business Details:', businessDetails);
      console.log('Selected Categories:', selectedCategories);
      console.log('Business Amenities:', businessAmenities);
      console.log('Business Policies:', businessPolicies);
      console.log('Business FAQs:', businessFaqs);
      console.log('Host Info:', hostInfo);
      console.log('Location Details:', locationDetails);
      console.log('Business Photos count:', businessPhotos.length);
      
      // Execute all updates in parallel using the correct apiRequest format
      const updates = await Promise.all([
        // Basic business info
        apiRequest('PUT', '/api/business/dashboard/info', businessInfo),
        
        // Categories  
        selectedCategories.length > 0 ? 
          apiRequest('PUT', '/api/business/dashboard/categories', { categoryIds: selectedCategories }) :
          Promise.resolve(new Response('{}', { status: 200 })),
        
        // Location
        apiRequest('PUT', '/api/business/dashboard/location', businessLocation),
        
        // Details
        apiRequest('PUT', '/api/business/dashboard/details', businessDetails),
        
        // Amenities
        apiRequest('PUT', '/api/business/dashboard/amenities', { amenities: businessAmenities }),
        
        // Business Policies
        apiRequest('PUT', '/api/business/dashboard/policies', { policies: businessPolicies }),
        
        // Business FAQs
        businessFaqs.length > 0 ?
          apiRequest('PUT', '/api/business/dashboard/faq', { faqs: businessFaqs }) :
          Promise.resolve(new Response('{}', { status: 200 })),
        
        // Host/Proprietor Information
        apiRequest('PUT', '/api/business/dashboard/proprietor', hostInfo),
        
        // Extended Details (including locationDetails)
        apiRequest('PUT', '/api/business/dashboard/extended-details', { 
          locationDetails,
          hostInfo
        }),
        
        // Photos
        businessPhotos.length > 0 ? 
          apiRequest('PUT', '/api/business/dashboard/photos', { photos: businessPhotos }) :
          Promise.resolve(new Response('{}', { status: 200 }))
      ]);

      return updates;
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/categories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/amenities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/policies'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/faq'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/proprietor'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/extended-details'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/profile-status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/metrics'] });
      
      toast({
        title: "Negócio ativado com sucesso!",
        description: "Todas as informações foram salvas e seu negócio está agora ativo na plataforma.",
      });
    },
    onError: (error) => {
      console.error('Error saving business:', error);
      toast({
        title: "Erro ao salvar",
        description: "Ocorreu um erro ao salvar as informações. Tente novamente.",
        variant: "destructive"
      });
    }
  });

  // Handle saving all business data
  const handleSaveAllBusinessData = () => {
    const completionPercentage = calculateCompletionPercentage();
    if (completionPercentage === 100) {
      saveAllMutation.mutate();
    } else {
      const missingFields = getMissingFields();
      toast({
        title: "Perfil incompleto",
        description: `Complete todos os campos obrigatórios para ativar seu negócio. Faltam: ${missingFields.join(', ')}`,
        variant: "destructive"
      });
    }
  };



  // Initialize form states with loaded data
  useEffect(() => {
    if (businessUser) {
      setBusinessInfo({
        username: businessUser.username || '',
        businessName: businessUser.businessName || '',
        ownerName: businessUser.ownerName || '',
        email: businessUser.email || '',
        phone: businessUser.phone || '',
        cnpj: businessUser.cnpj || ''
      });
    }
  }, [businessUser]);

  useEffect(() => {
    if (business) {
      setBusinessLocation({
        address: business.address || '',
        local: business.local || '',
        neighborhood: business.neighborhood || '',
        city: business.city || '',
        state: business.state || '',
        zipCode: business.zipCode || ''
      });
      setBusinessDetails({
        description: business.description || '',
        instagram: business.instagram || '',
        priceRange: business.priceRange || '',
        workingHours: business.workingHours || ''
      });
      setBusinessPhotos(business.photos || []);
      
      // Initialize extended details
      if (business.amenities) {
        setBusinessAmenities(business.amenities);
      }
      if (business.policies && typeof business.policies === 'object') {
        setBusinessPolicies({
          agePolicy: business.policies.agePolicy || '',
          cancellationPolicy: business.policies.cancellationPolicy || '',
          houseRules: business.policies.houseRules || '',
          safetyPolicy: business.policies.safetyPolicy || ''
        });
      }
      if (business.faqs && Array.isArray(business.faqs)) {
        setBusinessFaqs(business.faqs);
      }
      if (business.hostInfo && typeof business.hostInfo === 'object') {
        setHostInfo({
          name: business.hostInfo.name || '',
          bio: business.hostInfo.bio || '',
          experienceYears: business.hostInfo.experienceYears || 0,
          responseTime: business.hostInfo.responseTime || '',
          responseRate: business.hostInfo.responseRate || 100,
          isSuperhostEligible: business.hostInfo.isSuperhostEligible || false
        });
      }
      if (business.locationDetails) {
        setLocationDetails(business.locationDetails);
      }
    }
  }, [business]);

  useEffect(() => {
    if (businessCategories && Array.isArray(businessCategories)) {
      setSelectedCategories(businessCategories.map((cat: any) => cat.id));
    }
  }, [businessCategories]);

  // Sync saved data with local states
  useEffect(() => {
    if (savedBusinessAmenities && savedBusinessAmenities.amenities && Array.isArray(savedBusinessAmenities.amenities)) {
      setBusinessAmenities(savedBusinessAmenities.amenities);
    }
  }, [savedBusinessAmenities]);

  useEffect(() => {
    if (savedBusinessPolicies && savedBusinessPolicies.policies && typeof savedBusinessPolicies.policies === 'object') {
      setBusinessPolicies({
        agePolicy: savedBusinessPolicies.policies.agePolicy || '',
        cancellationPolicy: savedBusinessPolicies.policies.cancellationPolicy || '',
        houseRules: savedBusinessPolicies.policies.houseRules || '',
        safetyPolicy: savedBusinessPolicies.policies.safetyPolicy || ''
      });
    }
  }, [savedBusinessPolicies]);

  useEffect(() => {
    if (savedBusinessFaq && savedBusinessFaq.faqs && Array.isArray(savedBusinessFaq.faqs)) {
      setBusinessFaqs(savedBusinessFaq.faqs);
    }
  }, [savedBusinessFaq]);

  // Auto-refresh data based on active tab
  useEffect(() => {
    const refreshIntervals = {
      overview: 15000, // 15 seconds for metrics
      business: 60000, // 1 minute for business data
      promotion: 30000, // 30 seconds for promotion metrics
      events: 45000, // 45 seconds for events
      settings: 120000, // 2 minutes for settings
    };

    const intervalTime = refreshIntervals[activeTab as keyof typeof refreshIntervals] || 30000;
    
    const interval = setInterval(() => {
      switch (activeTab) {
        case 'overview':
          queryClient.invalidateQueries({ queryKey: ['/api/business/metrics'] });
          break;
        case 'business':
          queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
          break;
        case 'promotion':
          queryClient.invalidateQueries({ queryKey: ['/api/business/metrics'] });
          break;
        default:
          queryClient.invalidateQueries({ queryKey: ['/api/business/metrics'] });
          break;
      }
    }, intervalTime);
    
    return () => clearInterval(interval);
  }, [queryClient, activeTab]);

  if (userLoading || businessLoading || metricsLoading || categoriesLoading || businessCategoriesLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-miun-orange"></div>
      </div>
    );
  }

  const currentMetrics = metrics?.[0] || {
    views: 0,
    clicks: 0,
    calls: 0,
    websiteVisits: 0,
    favoritesCount: 0,
    reviewsReceived: 0,
  };

  const planTypes = {
    basic: { 
      name: 'Básico', 
      color: 'bg-gray-500', 
      price: 'R$ 49,90',
      features: ['Perfil básico', 'Até 3 fotos', 'Suporte por email'],
      limits: { photos: 3, analytics: 'básicas' }
    },
    premium: { 
      name: 'Premium', 
      color: 'bg-miun-orange', 
      price: 'R$ 149,90',
      features: ['Perfil destacado', 'Fotos ilimitadas', 'Analytics avançadas', 'Suporte prioritário'],
      limits: { photos: 'ilimitadas', analytics: 'avançadas' }
    },
    enterprise: { 
      name: 'Empresarial', 
      color: 'bg-miun-pink', 
      price: 'R$ 249,90',
      features: ['Múltiplas localizações', 'API personalizada', 'Manager dedicado', 'Relatórios personalizados'],
      limits: { photos: 'ilimitadas', analytics: 'completas' }
    },
  };

  const currentPlan = planTypes[business?.planType as keyof typeof planTypes] || planTypes.basic;

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-miun-card border-b border-miun-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 rounded-full premium-gradient flex items-center justify-center">
              <Building className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                {business?.name || businessUser?.businessName || 'Seu Negócio'}
              </h1>
              <p className="text-sm text-miun-text-secondary">
                Painel de Controle
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Badge className={`${currentPlan.color} text-white`}>
              <Crown className="w-3 h-3 mr-1" />
              {currentPlan.name}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10"
              onClick={refreshCurrentTab}
              title="Atualizar dados"
            >
              <RefreshCcw className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10"
            >
              <Bell className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10"
              onClick={() => logoutMutation.mutate()}
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="bg-miun-card border border-miun-border">
            <TabsTrigger value="overview" className="text-white data-[state=active]:bg-miun-orange">
              <BarChart3 className="w-4 h-4 mr-2" />
              Visão Geral
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-white data-[state=active]:bg-miun-orange">
              <TrendingUp className="w-4 h-4 mr-2" />
              Análises
            </TabsTrigger>
            <TabsTrigger value="events" className="text-white data-[state=active]:bg-miun-orange">
              <Calendar className="w-4 h-4 mr-2" />
              Eventos
            </TabsTrigger>
            <TabsTrigger value="business" className="text-white data-[state=active]:bg-miun-orange">
              <Building className="w-4 h-4 mr-2" />
              Meu Negócio
            </TabsTrigger>
            <TabsTrigger value="reviews" className="text-white data-[state=active]:bg-miun-orange">
              <Star className="w-4 h-4 mr-2" />
              Avaliações
            </TabsTrigger>
            <TabsTrigger value="promotion" className="text-white data-[state=active]:bg-miun-orange">
              <Zap className="w-4 h-4 mr-2" />
              Promoção
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-white data-[state=active]:bg-miun-orange">
              <Settings className="w-4 h-4 mr-2" />
              Configurações
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-miun-card border-miun-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-white">
                    Visualizações
                  </CardTitle>
                  <Eye className="h-4 w-4 text-miun-orange" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {(currentMetrics.views || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-miun-text-secondary">
                    este mês
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-white">
                    Cliques
                  </CardTitle>
                  <MousePointer className="h-4 w-4 text-miun-pink" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {(currentMetrics.clicks || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-miun-text-secondary">
                    este mês
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-white">
                    Contatos
                  </CardTitle>
                  <Phone className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {(currentMetrics.calls || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-miun-text-secondary">
                    este mês
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-white">
                    Favoritos
                  </CardTitle>
                  <Heart className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {(currentMetrics.favoritesCount || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-miun-text-secondary">
                    total
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Performance Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                    Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-miun-text-secondary">Alcance Potencial</span>
                        <span className="text-white">
                          {(currentMetrics?.clicks || 0) > 0 ? 
                            (((currentMetrics?.calls || 0) / (currentMetrics?.clicks || 1)) * 100).toFixed(1) + '%' : 
                            '0%'
                          }
                        </span>
                      </div>
                      <Progress value={(currentMetrics?.clicks || 0) > 0 ? ((currentMetrics?.calls || 0) / (currentMetrics?.clicks || 1)) * 100 : 0} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-miun-text-secondary">Engajamento</span>
                        <span className="text-white">
                          {(currentMetrics?.views || 0) > 0 ? 
                            (((currentMetrics?.clicks || 0) / (currentMetrics?.views || 1)) * 100).toFixed(1) + '%' : 
                            '0%'
                          }
                        </span>
                      </div>
                      <Progress value={(currentMetrics?.views || 0) > 0 ? ((currentMetrics?.clicks || 0) / (currentMetrics?.views || 1)) * 100 : 0} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="bg-miun-card border-miun-border cursor-pointer hover:bg-miun-card/80 transition-colors"
                onClick={() => setActiveTab('reviews')}
              >
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Star className="w-5 h-5 mr-2 text-yellow-500" />
                    Avaliações
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white mb-2">
                      {businessReviews && Array.isArray(businessReviews) && businessReviews.length > 0 
                        ? (businessReviews.reduce((acc: number, review: any) => acc + review.rating, 0) / businessReviews.length).toFixed(1)
                        : '5.00'
                      }
                    </div>
                    <div className="flex justify-center mb-2">
                      {[...Array(5)].map((_, i) => {
                        const averageRating = businessReviews && Array.isArray(businessReviews) && businessReviews.length > 0 
                          ? businessReviews.reduce((acc: number, review: any) => acc + review.rating, 0) / businessReviews.length
                          : 5;
                        return (
                          <Star 
                            key={i} 
                            className={`w-4 h-4 ${
                              i < Math.floor(averageRating) 
                                ? 'text-yellow-500 fill-current' 
                                : 'text-gray-500'
                            }`} 
                          />
                        );
                      })}
                    </div>
                    <p className="text-sm text-miun-text-secondary">
                      {(businessReviews && Array.isArray(businessReviews)) ? businessReviews.length : 0} avaliações
                    </p>
                    {businessReviews && Array.isArray(businessReviews) && businessReviews.length > 0 && (
                      <div className="mt-3 space-y-2">
                        <div className="flex justify-between text-xs text-miun-text-secondary">
                          <span>Distribuição</span>
                          <span>
                            {Array.isArray(businessReviews) ? businessReviews.filter((r: any) => r.rating >= 4).length : 0} positivas
                          </span>
                        </div>
                        <div className="flex space-x-1">
                          {[5, 4, 3, 2, 1].map((rating) => {
                            const count = Array.isArray(businessReviews) ? businessReviews.filter((r: any) => r.rating === rating).length : 0;
                            const percentage = Array.isArray(businessReviews) && businessReviews.length > 0 ? (count / businessReviews.length) * 100 : 0;
                            return (
                              <div 
                                key={rating}
                                className="flex-1 h-2 rounded-full overflow-hidden bg-miun-dark"
                              >
                                <div 
                                  className={`h-full transition-all duration-300 ${
                                    rating >= 4 ? 'bg-green-500' : 
                                    rating === 3 ? 'bg-yellow-500' : 'bg-red-500'
                                  }`}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            );
                          })}
                        </div>
                        <p className="text-xs text-miun-text-secondary text-center">
                          Clique para ver detalhes
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-miun-pink" />
                    Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-miun-text-secondary">Perfil Ativo</span>
                      <Badge className={business?.isActive ? 'bg-green-500' : 'bg-red-500'}>
                        {business?.isActive ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-miun-text-secondary">Verificado</span>
                      <Badge className={business?.verificationStatus === 'verified' ? 'bg-blue-500' : 'bg-yellow-500'}>
                        {business?.verificationStatus === 'verified' ? 'Verificado' : 'Pendente'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-miun-text-secondary">Plano</span>
                      <Badge className={currentPlan.color}>
                        {currentPlan.name}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white">Ações Rápidas</CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Ferramentas para melhorar sua presença
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Button variant="outline" className="h-auto p-4 border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                    <div className="text-center">
                      <BarChart3 className="w-6 h-6 text-miun-orange mx-auto mb-2" />
                      <p className="text-sm font-medium text-white">Métricas</p>
                    </div>
                  </Button>
                  <Button variant="outline" className="h-auto p-4 border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                    <div className="text-center">
                      <Target className="w-6 h-6 text-miun-pink mx-auto mb-2" />
                      <p className="text-sm font-medium text-white">Destaque-se</p>
                    </div>
                  </Button>
                  <Button variant="outline" className="h-auto p-4 border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                    <div className="text-center">
                      <Star className="w-6 h-6 text-green-500 mx-auto mb-2" />
                      <p className="text-sm font-medium text-white">Avaliações</p>
                    </div>
                  </Button>
                  <Button variant="outline" className="h-auto p-4 border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                    <div className="text-center">
                      <Zap className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
                      <p className="text-sm font-medium text-white">Promover</p>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Business Status */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Building className="w-5 h-5 mr-2 text-miun-orange" />
                    Status do Negócio
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-miun-text-secondary">Verificação:</span>
                    <Badge variant={business?.verificationStatus === 'verified' ? 'default' : 'secondary'}>
                      {business?.verificationStatus === 'verified' ? 'Verificado' : 
                       business?.verificationStatus === 'pending' ? 'Pendente' : 'Rejeitado'}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-miun-text-secondary">Avaliação:</span>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-500 mr-1" />
                      <span className="text-white">
                        {business?.rating ? Number(business.rating).toFixed(1) : '0.0'}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-miun-text-secondary">Avaliações:</span>
                    <span className="text-white">{business?.reviewCount || 0}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Crown className="w-5 h-5 mr-2 text-miun-pink" />
                    Plano Atual
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-miun-text-secondary">Plano:</span>
                    <Badge className={currentPlan.color}>
                      {currentPlan.name}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-miun-text-secondary">Valor:</span>
                    <span className="text-white font-semibold">{currentPlan.price}/mês</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-miun-text-secondary">Status:</span>
                    <Badge variant="default" className="bg-green-500">
                      Ativo
                    </Badge>
                  </div>
                  <Button
                    size="sm"
                    className="w-full premium-gradient text-white"
                  >
                    Gerenciar Plano
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white">Análises Detalhadas</CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Métricas de desempenho do seu negócio
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <TrendingUp className="w-12 h-12 text-miun-orange mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Análises Avançadas
                  </h3>
                  <p className="text-miun-text-secondary mb-4">
                    Visualize gráficos detalhados e insights sobre o desempenho do seu negócio
                  </p>
                  <Button className="premium-gradient text-white">
                    Em Breve
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {/* Analytics Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <BarChart className="w-5 h-5 mr-2 text-miun-orange" />
                    Visão Geral do Mês
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-miun-text-secondary">Total de Visualizações</span>
                      <span className="text-2xl font-bold text-white">
                        {(currentMetrics.views || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-miun-text-secondary">Cliques no Perfil</span>
                      <span className="text-2xl font-bold text-white">
                        {(currentMetrics.clicks || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-miun-text-secondary">Contatos Diretos</span>
                      <span className="text-2xl font-bold text-white">
                        {(currentMetrics.calls || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-miun-text-secondary">Visitas ao Site</span>
                      <span className="text-2xl font-bold text-white">
                        {(currentMetrics.websiteVisits || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <PieChart className="w-5 h-5 mr-2 text-miun-pink" />
                    Distribuição de Interações
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-miun-orange rounded-full mr-2"></div>
                        <span className="text-miun-text-secondary">Visualizações</span>
                      </div>
                      <span className="text-white font-medium">
                        {((currentMetrics.views || 0) / 
                          Math.max(1, (currentMetrics.views || 0) + (currentMetrics.clicks || 0) + (currentMetrics.calls || 0)) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-miun-pink rounded-full mr-2"></div>
                        <span className="text-miun-text-secondary">Cliques</span>
                      </div>
                      <span className="text-white font-medium">
                        {((currentMetrics.clicks || 0) / 
                          Math.max(1, (currentMetrics.views || 0) + (currentMetrics.clicks || 0) + (currentMetrics.calls || 0)) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                        <span className="text-miun-text-secondary">Contatos</span>
                      </div>
                      <span className="text-white font-medium">
                        {((currentMetrics.calls || 0) / 
                          Math.max(1, (currentMetrics.views || 0) + (currentMetrics.clicks || 0) + (currentMetrics.calls || 0)) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Analytics */}
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white">Análise Detalhada</CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Métricas avançadas do seu desempenho
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 border border-miun-border rounded-lg">
                    <Target className="w-8 h-8 text-miun-orange mx-auto mb-2" />
                    <h3 className="text-lg font-semibold text-white mb-1">Taxa de Conversão</h3>
                    <p className="text-2xl font-bold text-miun-orange">
                      {(currentMetrics?.clicks || 0) > 0 ? 
                        (((currentMetrics?.calls || 0) / (currentMetrics?.clicks || 1)) * 100).toFixed(1) + '%' : 
                        '0%'
                      }
                    </p>
                    <p className="text-sm text-miun-text-secondary">Cliques → Contatos</p>
                  </div>
                  <div className="text-center p-4 border border-miun-border rounded-lg">
                    <MousePointer className="w-8 h-8 text-miun-pink mx-auto mb-2" />
                    <h3 className="text-lg font-semibold text-white mb-1">CTR</h3>
                    <p className="text-2xl font-bold text-miun-pink">
                      {(currentMetrics?.views || 0) > 0 ? 
                        (((currentMetrics?.clicks || 0) / (currentMetrics?.views || 1)) * 100).toFixed(1) + '%' : 
                        '0%'
                      }
                    </p>
                    <p className="text-sm text-miun-text-secondary">Views → Cliques</p>
                  </div>
                  <div className="text-center p-4 border border-miun-border rounded-lg">
                    <Heart className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <h3 className="text-lg font-semibold text-white mb-1">Popularidade</h3>
                    <p className="text-2xl font-bold text-red-500">
                      {(currentMetrics.favoritesCount || 0).toLocaleString()}
                    </p>
                    <p className="text-sm text-miun-text-secondary">Favoritos totais</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="promotion" className="space-y-6">
            {/* Promotion Tools */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                    Boost de Visibilidade
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Apareça em destaque para mais clientes
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 border border-miun-border rounded-lg bg-gradient-to-r from-yellow-500/10 to-orange-500/10">
                    <h3 className="text-lg font-semibold text-white mb-2">Destaque por 24h</h3>
                    <p className="text-miun-text-secondary mb-3">
                      Seu negócio aparecerá na seção de destaque
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-yellow-500">R$ 19,90</span>
                      <Button className="bg-yellow-500 hover:bg-yellow-600 text-black">
                        Ativar Boost
                      </Button>
                    </div>
                  </div>
                  
                  <div className="p-4 border border-miun-border rounded-lg">
                    <h3 className="text-lg font-semibold text-white mb-2">Destaque Semanal</h3>
                    <p className="text-miun-text-secondary mb-3">
                      7 dias de visibilidade premium com desconto
                    </p>
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-2xl font-bold text-miun-orange">R$ 99,90</span>
                        <span className="text-sm text-miun-text-secondary line-through ml-2">R$ 139,30</span>
                      </div>
                      <Button className="premium-gradient text-white">
                        Ativar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Share className="w-5 h-5 mr-2 text-green-500" />
                    Ferramentas de Marketing
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Promova seu negócio nas redes sociais
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button variant="outline" className="w-full border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                    <Smartphone className="w-4 h-4 mr-2" />
                    Gerar Miun Code
                  </Button>
                  <Button variant="outline" className="w-full border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Link de Compartilhamento
                  </Button>
                  <Button variant="outline" className="w-full border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                    <Camera className="w-4 h-4 mr-2" />
                    Kit de Mídia
                  </Button>
                  
                  <Separator className="bg-miun-border" />
                  
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-white">Compartilhar em:</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        Facebook
                      </Button>
                      <Button size="sm" className="bg-pink-600 hover:bg-pink-700">
                        Instagram
                      </Button>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700">
                        WhatsApp
                      </Button>
                      <Button size="sm" className="bg-gray-600 hover:bg-gray-700">
                        LinkedIn
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Campaign Creation */}
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white">Crie uma campanha interna</CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Crie campanhas de Marketing dentro da própria Miun e eleve a sua visibilidade
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BarChart3 className="w-12 h-12 text-miun-orange mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Nenhuma campanha ativa
                  </h3>
                  <p className="text-miun-text-secondary mb-4">
                    Comece promovendo seu negócio para aparecer primeiro
                  </p>
                  <Button className="premium-gradient text-white">
                    Criar Primeira Campanha
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events" className="space-y-6">
            {/* Events Management */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Calendar className="w-5 h-5 mr-2 text-miun-orange" />
                    Criar Evento
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Divulgue eventos especiais do seu negócio
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-white">Nome do Evento</Label>
                    <Input 
                      placeholder="Ex: Promoção de Verão, Happy Hour..."
                      className="bg-miun-dark border-miun-border text-white mt-1"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white">Data de Início</Label>
                      <Input 
                        type="date"
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Data de Fim</Label>
                      <Input 
                        type="date"
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-white">Descrição</Label>
                    <Textarea 
                      placeholder="Descreva seu evento, promoções especiais, horários..."
                      className="bg-miun-dark border-miun-border text-white mt-1 min-h-[100px]"
                    />
                  </div>
                  <Button className="premium-gradient text-white w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Criar Evento
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-miun-pink" />
                    Eventos Ativos
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Gerencie seus eventos em andamento
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-miun-orange mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Nenhum evento ativo
                    </h3>
                    <p className="text-miun-text-secondary mb-4">
                      Crie seu primeiro evento para atrair mais clientes
                    </p>
                    <Button variant="outline" className="border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                      Ver Histórico
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Event Analytics */}
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-green-500" />
                  Performance dos Eventos
                </CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Acompanhe o engajamento dos seus eventos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 border border-miun-border rounded-lg">
                    <Eye className="w-8 h-8 text-miun-orange mx-auto mb-2" />
                    <h3 className="text-lg font-semibold text-white mb-1">0</h3>
                    <p className="text-sm text-miun-text-secondary">Visualizações</p>
                  </div>
                  <div className="text-center p-4 border border-miun-border rounded-lg">
                    <Users className="w-8 h-8 text-miun-pink mx-auto mb-2" />
                    <h3 className="text-lg font-semibold text-white mb-1">0</h3>
                    <p className="text-sm text-miun-text-secondary">Interessados</p>
                  </div>
                  <div className="text-center p-4 border border-miun-border rounded-lg">
                    <Share className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <h3 className="text-lg font-semibold text-white mb-1">0</h3>
                    <p className="text-sm text-miun-text-secondary">Compartilhamentos</p>
                  </div>
                  <div className="text-center p-4 border border-miun-border rounded-lg">
                    <Phone className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                    <h3 className="text-lg font-semibold text-white mb-1">0</h3>
                    <p className="text-sm text-miun-text-secondary">Contatos</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Event Templates */}
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Star className="w-5 h-5 mr-2 text-yellow-500" />
                  Templates de Eventos
                </CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Use modelos prontos para criar eventos rapidamente
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border border-miun-border rounded-lg bg-gradient-to-r from-red-500/10 to-pink-500/10">
                    <h3 className="text-white font-semibold mb-2">Happy Hour</h3>
                    <p className="text-sm text-miun-text-secondary mb-3">
                      Promoção de bebidas e petiscos no final do dia
                    </p>
                    <Button size="sm" variant="outline" className="border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                      Usar Template
                    </Button>
                  </div>
                  <div className="p-4 border border-miun-border rounded-lg bg-gradient-to-r from-blue-500/10 to-cyan-500/10">
                    <h3 className="text-white font-semibold mb-2">Promoção Sazonal</h3>
                    <p className="text-sm text-miun-text-secondary mb-3">
                      Ofertas especiais para datas comemorativas
                    </p>
                    <Button size="sm" variant="outline" className="border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                      Usar Template
                    </Button>
                  </div>
                  <div className="p-4 border border-miun-border rounded-lg bg-gradient-to-r from-green-500/10 to-emerald-500/10">
                    <h3 className="text-white font-semibold mb-2">Inauguração</h3>
                    <p className="text-sm text-miun-text-secondary mb-3">
                      Celebre a abertura de um novo local ou serviço
                    </p>
                    <Button size="sm" variant="outline" className="border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                      Usar Template
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="business" className="space-y-6">
            {/* Business Profile Management */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Building className="w-5 h-5 mr-2 text-miun-orange" />
                    Informações do Negócio
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Gerencie as informações básicas do seu estabelecimento
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white">Nome de Usuário</Label>
                      <Input 
                        value={businessInfo.username}
                        onChange={(e) => setBusinessInfo({...businessInfo, username: e.target.value})}
                        className="bg-miun-dark border-miun-border text-white mt-1"
                        placeholder="ex: meurestaurante123"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Nome do Negócio</Label>
                      <Input 
                        value={businessInfo.businessName}
                        onChange={(e) => setBusinessInfo({...businessInfo, businessName: e.target.value})}
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Proprietário</Label>
                      <Input 
                        value={businessInfo.ownerName}
                        onChange={(e) => setBusinessInfo({...businessInfo, ownerName: e.target.value})}
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-white">E-mail</Label>
                      <Input 
                        value={businessInfo.email}
                        onChange={(e) => setBusinessInfo({...businessInfo, email: e.target.value})}
                        className="bg-miun-dark border-miun-border text-white mt-1"
                        type="email"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Telefone</Label>
                      <Input 
                        value={businessInfo.phone}
                        onChange={(e) => setBusinessInfo({...businessInfo, phone: e.target.value})}
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-white">CNPJ (opcional)</Label>
                    <Input 
                      value={businessInfo.cnpj}
                      onChange={(e) => setBusinessInfo({...businessInfo, cnpj: e.target.value})}
                      placeholder="00.000.000/0001-00"
                      className="bg-miun-dark border-miun-border text-white mt-1"
                    />
                  </div>

                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Tag className="w-5 h-5 mr-2 text-miun-pink" />
                    Categorias do Negócio
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Selecione as categorias que melhor representam seu negócio
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(categories && Array.isArray(categories)) ? categories.map((category: any) => {
                      const isSelected = selectedCategories.includes(category.id);
                      return (
                        <div 
                          key={category.id}
                          onClick={() => {
                            if (isSelected) {
                              setSelectedCategories(selectedCategories.filter(id => id !== category.id));
                            } else {
                              setSelectedCategories([...selectedCategories, category.id]);
                            }
                          }}
                          className={`p-3 rounded-lg border cursor-pointer transition-all ${
                            isSelected 
                              ? 'border-miun-orange bg-miun-orange/10' 
                              : 'border-miun-border hover:border-miun-orange/50'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <span className="text-xl">
                              {category.icon === 'utensils' ? '🍴' : 
                               category.icon === 'gamepad' ? '🎮' : 
                               category.icon === 'shopping-cart' ? '🛒' : 
                               category.icon === 'bed' ? '🏨' : 
                               category.icon === 'heart' ? '🏥' : '🔧'}
                            </span>
                            <div className="flex-1">
                              <h4 className="text-white font-medium text-sm">
                                {category.name}
                              </h4>
                              <p className="text-xs text-miun-text-secondary">
                                {category.description}
                              </p>
                            </div>
                            <div className={`w-4 h-4 rounded border-2 ${
                              isSelected 
                                ? 'bg-miun-orange border-miun-orange' 
                                : 'border-miun-border'
                            }`}>
                              {isSelected && (
                                <Check className="w-3 h-3 text-white m-0.5" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }) : null}
                  </div>
                  
                  <div className="pt-4 border-t border-miun-border">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-white">Categorias Selecionadas</p>
                      <span className="text-xs text-miun-text-secondary">
                        {selectedCategories.length} de {(categories && Array.isArray(categories)) ? categories.length : 0}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(businessCategories && Array.isArray(businessCategories)) ? businessCategories.map((category: any) => (
                        <div key={category.id} className="inline-flex items-center px-3 py-1 rounded-full bg-miun-orange/20 border border-miun-orange text-miun-orange text-sm">
                          {category.name}
                          <X 
                            className="w-3 h-3 ml-2 cursor-pointer hover:text-white" 
                            onClick={() => {
                              setSelectedCategories(selectedCategories.filter(id => id !== category.id));
                            }}
                          />
                        </div>
                      )) : null}
                    </div>
                  </div>
                  

                </CardContent>
              </Card>
            </div>

            {/* Location Card - moved to new row */}
            <div className="grid grid-cols-1 gap-6">
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <MapPin className="w-5 h-5 mr-2 text-green-500" />
                    Localização
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Configure o endereço e localização do seu negócio
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Campo Local */}
                  <div className="mb-4">
                    <Label className="text-white">Local</Label>
                    <Input 
                      value={businessLocation.local || ''}
                      onChange={(e) => {
                        const newLocation = {...businessLocation, local: e.target.value};
                        setBusinessLocation(newLocation);
                        // Auto-update address field
                        const fullAddress = `${newLocation.local ? newLocation.local + ', ' : ''}${newLocation.neighborhood}, ${newLocation.city} - ${newLocation.state}, ${newLocation.zipCode}`.replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '');
                        setBusinessLocation(prev => ({...prev, address: fullAddress}));
                      }}
                      placeholder="Ex: Shopping Center ABC, Edifício Comercial XYZ"
                      className="bg-miun-dark border-miun-border text-white mt-1"
                    />
                  </div>

                  {/* Campos separados de endereço */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white">Bairro</Label>
                      <Input 
                        value={businessLocation.neighborhood}
                        onChange={(e) => {
                          const newLocation = {...businessLocation, neighborhood: e.target.value};
                          setBusinessLocation(newLocation);
                          // Auto-update address field
                          const fullAddress = `${newLocation.local ? newLocation.local + ', ' : ''}${newLocation.neighborhood}, ${newLocation.city} - ${newLocation.state}, ${newLocation.zipCode}`.replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '');
                          setBusinessLocation(prev => ({...prev, address: fullAddress}));
                        }}
                        placeholder="Ex: Centro"
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label className="text-white">Cidade</Label>
                      <Input 
                        value={businessLocation.city}
                        onChange={(e) => {
                          const newLocation = {...businessLocation, city: e.target.value};
                          setBusinessLocation(newLocation);
                          // Auto-update address field
                          const fullAddress = `${newLocation.local ? newLocation.local + ', ' : ''}${newLocation.neighborhood}, ${newLocation.city} - ${newLocation.state}, ${newLocation.zipCode}`.replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '');
                          setBusinessLocation(prev => ({...prev, address: fullAddress}));
                        }}
                        placeholder="Ex: São Paulo"
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label className="text-white">Estado</Label>
                      <Input 
                        value={businessLocation.state}
                        onChange={(e) => {
                          const newLocation = {...businessLocation, state: e.target.value};
                          setBusinessLocation(newLocation);
                          // Auto-update address field
                          const fullAddress = `${newLocation.local ? newLocation.local + ', ' : ''}${newLocation.neighborhood}, ${newLocation.city} - ${newLocation.state}, ${newLocation.zipCode}`.replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '');
                          setBusinessLocation(prev => ({...prev, address: fullAddress}));
                        }}
                        placeholder="Ex: SP"
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label className="text-white">CEP</Label>
                      <Input 
                        value={businessLocation.zipCode}
                        onChange={(e) => {
                          const newLocation = {...businessLocation, zipCode: e.target.value};
                          setBusinessLocation(newLocation);
                          // Auto-update address field
                          const fullAddress = `${newLocation.local ? newLocation.local + ', ' : ''}${newLocation.neighborhood}, ${newLocation.city} - ${newLocation.state}, ${newLocation.zipCode}`.replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '');
                          setBusinessLocation(prev => ({...prev, address: fullAddress}));
                        }}
                        placeholder="Ex: 01234-567"
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                  </div>

                  {/* Endereço completo (auto-gerado) */}
                  <div>
                    <Label className="text-white">Endereço Completo (Gerado automaticamente)</Label>
                    <Textarea 
                      value={businessLocation.address}
                      onChange={(e) => setBusinessLocation({...businessLocation, address: e.target.value})}
                      className="bg-miun-dark border-miun-border text-white mt-1 min-h-[60px]"
                      placeholder="O endereço será gerado automaticamente conforme você preenche os campos acima"
                    />
                  </div>

                  {/* Botão de ação */}

                </CardContent>
              </Card>
            </div>

            {/* Business Details */}
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Briefcase className="w-5 h-5 mr-2 text-miun-pink" />
                  Detalhes do Negócio
                </CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Informações detalhadas sobre seu estabelecimento
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-white">Descrição do Negócio</Label>
                  <Textarea 
                    value={businessDetails.description}
                    onChange={(e) => setBusinessDetails({...businessDetails, description: e.target.value})}
                    placeholder="Descreva seu negócio, serviços oferecidos, diferenciais..."
                    className="bg-miun-dark border-miun-border text-white mt-1 min-h-[120px]"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-white">Instagram</Label>
                    <Input 
                      value={businessDetails.instagram}
                      onChange={(e) => setBusinessDetails({...businessDetails, instagram: e.target.value})}
                      placeholder="@seuinstagram"
                      className="bg-miun-dark border-miun-border text-white mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-white">Faixa de Preço</Label>
                    <Input 
                      value={businessDetails.priceRange}
                      onChange={(e) => setBusinessDetails({...businessDetails, priceRange: e.target.value})}
                      placeholder="R$ 20-50"
                      className="bg-miun-dark border-miun-border text-white mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-white">Horário de Funcionamento</Label>
                    <Input 
                      value={businessDetails.workingHours}
                      onChange={(e) => setBusinessDetails({...businessDetails, workingHours: e.target.value})}
                      placeholder="Seg-Sex: 8h-18h"
                      className="bg-miun-dark border-miun-border text-white mt-1"
                    />
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* Extended Business Details - New Sections */}
            <div className="space-y-6">
              {/* Business Amenities */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                    Amenidades
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Configure as amenidades oferecidas pelo seu estabelecimento
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {[
                      'Wi-Fi gratuito', 'Ar condicionado', 'Estacionamento', 'Acessibilidade',
                      'Pet friendly', 'Delivery', 'Cartão de crédito', 'Ambiente climatizado',
                      'Música ao vivo', 'TV', 'Banheiro', 'Área externa',
                      'Área fumante', 'Playground', 'Área VIP', 'Serviço de mesa'
                    ].map((amenity) => {
                      const isSelected = businessAmenities.includes(amenity);
                      return (
                        <div
                          key={amenity}
                          onClick={() => {
                            if (isSelected) {
                              setBusinessAmenities(businessAmenities.filter(a => a !== amenity));
                            } else {
                              setBusinessAmenities([...businessAmenities, amenity]);
                            }
                          }}
                          className={`p-3 rounded-lg border cursor-pointer transition-all text-center ${
                            isSelected 
                              ? 'border-green-500 bg-green-500/10' 
                              : 'border-miun-border hover:border-green-500/50'
                          }`}
                        >
                          <span className="text-sm text-white">{amenity}</span>
                        </div>
                      );
                    })}
                  </div>

                </CardContent>
              </Card>

              {/* Business Policies */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2 text-blue-500" />
                    Políticas do Estabelecimento
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Configure políticas importantes para seus clientes
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-white">Política de Idade</Label>
                    <Textarea 
                      value={businessPolicies.agePolicy}
                      onChange={(e) => setBusinessPolicies({...businessPolicies, agePolicy: e.target.value})}
                      placeholder="Ex: Estabelecimento adequado para todas as idades..."
                      className="bg-miun-dark border-miun-border text-white mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-white">Política de Cancelamento</Label>
                    <Textarea 
                      value={businessPolicies.cancellationPolicy}
                      onChange={(e) => setBusinessPolicies({...businessPolicies, cancellationPolicy: e.target.value})}
                      placeholder="Ex: Cancelamentos com até 24h de antecedência..."
                      className="bg-miun-dark border-miun-border text-white mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-white">Regras da Casa</Label>
                    <Textarea 
                      value={businessPolicies.houseRules}
                      onChange={(e) => setBusinessPolicies({...businessPolicies, houseRules: e.target.value})}
                      placeholder="Ex: Proibido fumar em área interna..."
                      className="bg-miun-dark border-miun-border text-white mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-white">Política de Segurança</Label>
                    <Textarea 
                      value={businessPolicies.safetyPolicy}
                      onChange={(e) => setBusinessPolicies({...businessPolicies, safetyPolicy: e.target.value})}
                      placeholder="Ex: Utilizamos todos os protocolos de segurança..."
                      className="bg-miun-dark border-miun-border text-white mt-1"
                    />
                  </div>

                </CardContent>
              </Card>

              {/* FAQ Section */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <MessageCircle className="w-5 h-5 mr-2 text-purple-500" />
                    Perguntas Frequentes (FAQ)
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Adicione respostas para as perguntas mais comuns dos clientes
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {businessFaqs.map((faq, index) => (
                    <div key={index} className="p-4 border border-miun-border rounded-lg">
                      <div className="space-y-3">
                        <div>
                          <Label className="text-white">Pergunta</Label>
                          <Input 
                            value={faq.question}
                            onChange={(e) => {
                              const newFaqs = [...businessFaqs];
                              newFaqs[index].question = e.target.value;
                              setBusinessFaqs(newFaqs);
                            }}
                            placeholder="Ex: Vocês aceitam cartão?"
                            className="bg-miun-dark border-miun-border text-white mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-white">Resposta</Label>
                          <Textarea 
                            value={faq.answer}
                            onChange={(e) => {
                              const newFaqs = [...businessFaqs];
                              newFaqs[index].answer = e.target.value;
                              setBusinessFaqs(newFaqs);
                            }}
                            placeholder="Ex: Sim, aceitamos cartão de crédito e débito..."
                            className="bg-miun-dark border-miun-border text-white mt-1"
                          />
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setBusinessFaqs(businessFaqs.filter((_, i) => i !== index))}
                          className="border-red-500 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Remover
                        </Button>
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => setBusinessFaqs([...businessFaqs, { question: '', answer: '' }])}
                    className="w-full border-miun-border bg-miun-dark hover:bg-miun-dark/50"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Pergunta
                  </Button>

                </CardContent>
              </Card>

              {/* Host Information */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <User className="w-5 h-5 mr-2 text-miun-orange" />
                    Informações do Proprietário
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Configure informações sobre o proprietário/anfitrião
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white">Nome do Anfitrião</Label>
                      <Input 
                        value={hostInfo.name}
                        onChange={(e) => setHostInfo({...hostInfo, name: e.target.value})}
                        placeholder="Nome completo"
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Anos de Experiência</Label>
                      <Input 
                        type="number"
                        value={hostInfo.experienceYears}
                        onChange={(e) => setHostInfo({...hostInfo, experienceYears: parseInt(e.target.value) || 0})}
                        placeholder="0"
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-white">Biografia</Label>
                    <Textarea 
                      value={hostInfo.bio}
                      onChange={(e) => setHostInfo({...hostInfo, bio: e.target.value})}
                      placeholder="Conte sobre sua experiência e paixão pelo negócio..."
                      className="bg-miun-dark border-miun-border text-white mt-1 min-h-[100px]"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white">Tempo de Resposta</Label>
                      <Input 
                        value={hostInfo.responseTime}
                        onChange={(e) => setHostInfo({...hostInfo, responseTime: e.target.value})}
                        placeholder="Ex: Dentro de 1 hora"
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Taxa de Resposta (%)</Label>
                      <Input 
                        type="number"
                        min="0"
                        max="100"
                        value={hostInfo.responseRate}
                        onChange={(e) => setHostInfo({...hostInfo, responseRate: parseInt(e.target.value) || 100})}
                        className="bg-miun-dark border-miun-border text-white mt-1"
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      checked={hostInfo.isSuperhostEligible}
                      onCheckedChange={(checked) => setHostInfo({...hostInfo, isSuperhostEligible: checked})}
                    />
                    <Label className="text-white">Elegível para Superhost</Label>
                  </div>

                </CardContent>
              </Card>
            </div>

            {/* Business Photos */}
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Camera className="w-5 h-5 mr-2 text-yellow-500" />
                  Galeria de Fotos
                </CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Adicione até 6 fotos atrativas do seu estabelecimento
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-4">
                  {Array.from({ length: 6 }, (_, i) => {
                    const photoIndex = i;
                    const hasPhoto = businessPhotos[photoIndex];
                    return (
                      <div key={i} className={`aspect-[4/3] border-2 rounded-lg relative ${
                        hasPhoto 
                          ? 'border-miun-orange bg-miun-orange/10' 
                          : 'border-dashed border-miun-border bg-miun-dark/50 hover:bg-miun-dark/70'
                      } transition-colors cursor-pointer`}>
                        {hasPhoto ? (
                          <div className="relative w-full h-full">
                            <img 
                              src={hasPhoto} 
                              alt={`Foto ${i + 1}`}
                              className="w-full h-full object-cover rounded-lg"
                            />
                            <button
                              onClick={() => {
                                const newPhotos = [...businessPhotos];
                                newPhotos.splice(photoIndex, 1);
                                setBusinessPhotos(newPhotos);
                              }}
                              className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <div className="text-center">
                              <Camera className="w-8 h-8 text-miun-text-secondary mx-auto mb-2" />
                              <p className="text-xs text-miun-text-secondary">Foto {i + 1}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-miun-text-secondary">
                      {businessPhotos.length} de 6 fotos adicionadas
                    </p>
                    <p className="text-xs text-miun-text-secondary">
                      Formato recomendado: 1200x900px (4:3)
                    </p>
                  </div>
                  <div className="space-x-2">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      id="photo-upload"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        files.forEach(file => {
                          if (businessPhotos.length < 6) {
                            // Compress image before adding
                            const canvas = document.createElement('canvas');
                            const ctx = canvas.getContext('2d');
                            const img = new Image();
                            
                            img.onload = () => {
                              // Calculate new dimensions (max 800x600)
                              let { width, height } = img;
                              const maxWidth = 800;
                              const maxHeight = 600;
                              
                              if (width > height) {
                                if (width > maxWidth) {
                                  height = (height * maxWidth) / width;
                                  width = maxWidth;
                                }
                              } else {
                                if (height > maxHeight) {
                                  width = (width * maxHeight) / height;
                                  height = maxHeight;
                                }
                              }
                              
                              canvas.width = width;
                              canvas.height = height;
                              
                              // Draw and compress
                              ctx?.drawImage(img, 0, 0, width, height);
                              const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
                              
                              setBusinessPhotos(prev => [...prev, compressedDataUrl]);
                            };
                            
                            img.src = URL.createObjectURL(file);
                          }
                        });
                        // Clear the input
                        e.target.value = '';
                      }}
                    />
                    <Button 
                      variant="outline" 
                      onClick={() => document.getElementById('photo-upload')?.click()}
                      disabled={businessPhotos.length >= 6}
                      className="border-miun-border bg-miun-dark hover:bg-miun-dark/50"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Adicionar
                    </Button>

                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Single Save Button with Validation */}
            <div className="sticky bottom-0 bg-miun-black/95 backdrop-blur-sm border-t border-miun-border p-6 mt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">Finalizar Configuração do Negócio</h3>
                  <p className="text-sm text-miun-text-secondary">
                    Complete todos os campos obrigatórios para ativar seu negócio na plataforma
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">
                    {Math.round(calculateCompletionPercentage())}%
                  </div>
                  <p className="text-xs text-miun-text-secondary">Completude</p>
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="w-full bg-miun-dark rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-miun-orange to-miun-pink h-2 rounded-full transition-all duration-300"
                    style={{ width: `${calculateCompletionPercentage()}%` }}
                  ></div>
                </div>
                <div className="text-xs text-miun-text-secondary">
                  {getMissingFields().length > 0 && (
                    <span>Campos obrigatórios em falta: {getMissingFields().join(', ')}</span>
                  )}
                </div>
              </div>
              
              <Button 
                className="premium-gradient text-white w-full h-12 text-base font-semibold"
                onClick={handleSaveAllBusinessData}
                disabled={saveAllMutation.isPending || calculateCompletionPercentage() < 100}
              >
                {saveAllMutation.isPending ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                ) : calculateCompletionPercentage() < 100 ? (
                  <AlertCircle className="w-5 h-5 mr-2" />
                ) : (
                  <CheckCircle className="w-5 h-5 mr-2" />
                )}
                {calculateCompletionPercentage() < 100 ? 
                  `Complete os campos obrigatórios (${Math.round(calculateCompletionPercentage())}%)` :
                  'Salvar e Ativar Negócio'
                }
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-6">
            {/* Reviews Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Avaliações Recebidas</h2>
                <p className="text-miun-text-secondary">
                  Veja todas as avaliações que seu negócio recebeu
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="flex items-center text-2xl font-bold text-white">
                    <Star className="w-6 h-6 text-orange-500 fill-current mr-2" />
                    {businessReviews && Array.isArray(businessReviews) && businessReviews.length > 0 
                      ? (businessReviews.reduce((acc: number, review: any) => acc + review.rating, 0) / businessReviews.length).toFixed(1)
                      : '5.00'
                    }
                  </div>
                  <p className="text-sm text-miun-text-secondary">
                    {(businessReviews && Array.isArray(businessReviews)) ? businessReviews.length : 0} avaliações
                  </p>
                </div>
              </div>
            </div>

            {/* Reviews Summary Card */}
            <Card className="bg-gradient-to-r from-miun-orange/20 to-miun-pink/20 border-miun-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Star className="w-5 h-5 mr-2 text-orange-500" />
                  Resumo das Avaliações
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    const count = (businessReviews && Array.isArray(businessReviews)) ? businessReviews.filter((review: any) => review.rating === rating).length : 0;
                    const percentage = (businessReviews && Array.isArray(businessReviews) && businessReviews.length > 0) ? (count / businessReviews.length) * 100 : 0;
                    
                    return (
                      <div key={rating} className="text-center">
                        <div className="flex items-center justify-center mb-2">
                          <span className="text-white font-semibold mr-1">{rating}</span>
                          <Star className="w-4 h-4 text-orange-500 fill-current" />
                        </div>
                        <div className="w-full bg-miun-dark rounded-full h-2 mb-2">
                          <div 
                            className="bg-gradient-to-r from-orange-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <p className="text-xs text-miun-text-secondary">{count} ({percentage.toFixed(0)}%)</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Reviews List */}
            {reviewsLoading ? (
              <Card className="bg-miun-card border-miun-border">
                <CardContent className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mr-3"></div>
                  <span className="text-white">Carregando avaliações...</span>
                </CardContent>
              </Card>
            ) : businessReviews && Array.isArray(businessReviews) && businessReviews.length > 0 ? (
              <div className="space-y-4">
                {businessReviews.map((review: any) => (
                  <Card key={review.id} className="bg-miun-card border-miun-border">
                    <CardContent className="pt-6">
                      <div className="flex items-start space-x-4">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={review.userProfileImage} />
                          <AvatarFallback className="bg-miun-orange text-white">
                            {review.userName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <h4 className="text-white font-semibold">{review.userName}</h4>
                              <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-4 h-4 ${
                                      star <= review.rating
                                        ? 'text-orange-500 fill-current'
                                        : 'text-gray-600'
                                    }`}
                                  />
                                ))}
                                <span className="ml-2 text-sm text-miun-text-secondary">
                                  {new Date(review.createdAt).toLocaleDateString('pt-BR')}
                                </span>
                              </div>
                            </div>
                            <Badge className={
                              review.rating >= 4 ? 'bg-green-500' : 
                              review.rating >= 3 ? 'bg-yellow-500' : 'bg-red-500'
                            }>
                              {review.rating >= 4 ? 'Positiva' : 
                               review.rating >= 3 ? 'Neutra' : 'Negativa'}
                            </Badge>
                          </div>
                          {review.comment && (
                            <p className="text-miun-text-secondary leading-relaxed">
                              "{review.comment}"
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-miun-card border-miun-border">
                <CardContent className="text-center py-12">
                  <div className="w-16 h-16 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="w-8 h-8 text-orange-500" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Nenhuma avaliação ainda
                  </h3>
                  <p className="text-miun-text-secondary mb-6">
                    Quando os clientes avaliarem seu negócio, você verá as avaliações aqui.
                  </p>
                  <Button 
                    className="premium-gradient text-white"
                    onClick={() => setActiveTab('business')}
                  >
                    <Share className="w-4 h-4 mr-2" />
                    Compartilhar Negócio
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            {/* Account Settings */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Settings className="w-5 h-5 mr-2 text-miun-orange" />
                    Configurações da Conta
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Gerencie suas preferências de conta
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-white">Notificações por Email</Label>
                      <p className="text-sm text-miun-text-secondary">Receba atualizações sobre seu negócio</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-white">Perfil Público</Label>
                      <p className="text-sm text-miun-text-secondary">Seu negócio aparece nas buscas</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-white">Análises Detalhadas</Label>
                      <p className="text-sm text-miun-text-secondary">Receba relatórios semanais</p>
                    </div>
                    <Switch />
                  </div>
                  <Separator className="bg-miun-border" />
                  <div>
                    <Label className="text-white">Alterar Senha</Label>
                    <div className="space-y-2 mt-2">
                      <Input type="password" placeholder="Senha atual" className="bg-miun-dark border-miun-border text-white" />
                      <Input type="password" placeholder="Nova senha" className="bg-miun-dark border-miun-border text-white" />
                      <Input type="password" placeholder="Confirmar nova senha" className="bg-miun-dark border-miun-border text-white" />
                    </div>
                    <Button className="premium-gradient text-white mt-2">
                      Alterar Senha
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <CreditCard className="w-5 h-5 mr-2 text-green-500" />
                    Plano e Faturamento
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Gerencie seu plano e pagamentos
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 border border-miun-border rounded-lg bg-gradient-to-r from-miun-orange/10 to-miun-pink/10">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-white">{currentPlan.name}</h3>
                      <Badge className={currentPlan.color}>Ativo</Badge>
                    </div>
                    <p className="text-2xl font-bold text-white mb-2">{currentPlan.price}</p>
                    <p className="text-sm text-miun-text-secondary mb-3">por mês</p>
                    <ul className="space-y-1">
                      {currentPlan.features.map((feature, index) => (
                        <li key={index} className="text-sm text-miun-text-secondary flex items-center">
                          <CheckCircle className="w-3 h-3 text-green-500 mr-2" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="space-y-2">
                    <Button variant="outline" className="w-full border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                      <Crown className="w-4 h-4 mr-2" />
                      Upgrade de Plano
                    </Button>
                    <Button variant="outline" className="w-full border-miun-border bg-miun-dark hover:bg-miun-dark/50">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Histórico de Pagamentos
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Business Verification */}
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Award className="w-5 h-5 mr-2 text-blue-500" />
                  Verificação do Negócio
                </CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Verifique seu negócio para ganhar credibilidade
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 border border-miun-border rounded-lg">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Award className="w-6 h-6 text-blue-500" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">Verificação Básica</h3>
                    <p className="text-sm text-miun-text-secondary mb-3">
                      Confirme seu e-mail e telefone
                    </p>
                    <Badge className={businessUser?.email ? 'bg-green-500' : 'bg-yellow-500'}>
                      {businessUser?.email ? 'Verificado' : 'Pendente'}
                    </Badge>
                  </div>
                  
                  <div className="text-center p-4 border border-miun-border rounded-lg">
                    <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Building className="w-6 h-6 text-green-500" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">Verificação CNPJ</h3>
                    <p className="text-sm text-miun-text-secondary mb-3">
                      Comprove a legalidade do negócio
                    </p>
                    <Badge className={businessUser?.cnpj ? 'bg-green-500' : 'bg-gray-500'}>
                      {businessUser?.cnpj ? 'Verificado' : 'Opcional'}
                    </Badge>
                  </div>
                  
                  <div className="text-center p-4 border border-miun-border rounded-lg">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                      <MapPin className="w-6 h-6 text-purple-500" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">Verificação Local</h3>
                    <p className="text-sm text-miun-text-secondary mb-3">
                      Confirme localização física
                    </p>
                    <Badge className="bg-yellow-500">
                      Pendente
                    </Badge>
                  </div>
                </div>
                
                <div className="mt-6 text-center">
                  <Button className="premium-gradient text-white">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Iniciar Verificação
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="bg-miun-card border-red-500/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2 text-red-500" />
                  Zona de Perigo
                </CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Ações irreversíveis para sua conta
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="border-yellow-500/20 bg-yellow-500/10">
                  <AlertCircle className="h-4 w-4 text-yellow-500" />
                  <AlertTitle className="text-yellow-500">Atenção</AlertTitle>
                  <AlertDescription className="text-miun-text-secondary">
                    As ações abaixo são permanentes e não podem ser desfeitas.
                  </AlertDescription>
                </Alert>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button variant="outline" className="border-red-500/50 text-red-500 hover:bg-red-500/10">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Desativar Conta Temporariamente
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="destructive" className="bg-red-500 hover:bg-red-600">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Excluir Conta Permanentemente
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-miun-card border-miun-border">
                      <DialogHeader>
                        <DialogTitle className="text-white">Confirmar Exclusão</DialogTitle>
                        <DialogDescription className="text-miun-text-secondary">
                          Esta ação não pode ser desfeita. Todos os dados serão perdidos permanentemente.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Input 
                          placeholder="Digite EXCLUIR para confirmar"
                          className="bg-miun-dark border-miun-border text-white"
                        />
                        <div className="flex gap-2">
                          <Button variant="outline" className="flex-1 border-miun-border">
                            Cancelar
                          </Button>
                          <Button variant="destructive" className="flex-1">
                            Excluir Permanentemente
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}