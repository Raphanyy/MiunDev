import { useState } from 'react';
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
  Target
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { BusinessUser, BusinessMetrics, Business } from '@shared/schema';

export default function BusinessDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch business user data
  const { data: businessUser, isLoading: userLoading } = useQuery<BusinessUser>({
    queryKey: ['/api/business/profile'],
  });

  // Fetch business data
  const { data: business, isLoading: businessLoading } = useQuery<Business>({
    queryKey: ['/api/business/details'],
  });

  // Fetch metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery<BusinessMetrics[]>({
    queryKey: ['/api/business/metrics'],
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest('/api/business/auth/logout', 'POST'),
    onSuccess: () => {
      queryClient.clear();
      window.location.href = '/business-login';
    },
  });

  if (userLoading || businessLoading || metricsLoading) {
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
    basic: { name: 'Básico', color: 'bg-gray-500', price: 'R$ 49,90' },
    premium: { name: 'Premium', color: 'bg-miun-orange', price: 'R$ 149,90' },
    enterprise: { name: 'Empresarial', color: 'bg-miun-pink', price: 'R$ 249,90' },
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
                {businessUser?.businessName || 'Seu Negócio'}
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
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-miun-card border border-miun-border">
            <TabsTrigger value="overview" className="text-white data-[state=active]:bg-miun-orange">
              <BarChart3 className="w-4 h-4 mr-2" />
              Visão Geral
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-white data-[state=active]:bg-miun-orange">
              <TrendingUp className="w-4 h-4 mr-2" />
              Análises
            </TabsTrigger>
            <TabsTrigger value="business" className="text-white data-[state=active]:bg-miun-orange">
              <Building className="w-4 h-4 mr-2" />
              Meu Negócio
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
                    Ligações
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

          <TabsContent value="business" className="space-y-6">
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white">Informações do Negócio</CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Gerencie as informações do seu estabelecimento
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-white block mb-2">
                      Nome do Negócio
                    </label>
                    <p className="text-miun-text-secondary">
                      {businessUser?.businessName || 'Não informado'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white block mb-2">
                      Proprietário
                    </label>
                    <p className="text-miun-text-secondary">
                      {businessUser?.ownerName || 'Não informado'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white block mb-2">
                      E-mail
                    </label>
                    <p className="text-miun-text-secondary">
                      {businessUser?.email || 'Não informado'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white block mb-2">
                      Telefone
                    </label>
                    <p className="text-miun-text-secondary">
                      {businessUser?.phone || 'Não informado'}
                    </p>
                  </div>
                </div>
                <Button className="premium-gradient text-white">
                  Editar Informações
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="bg-miun-card border-miun-border">
              <CardHeader>
                <CardTitle className="text-white">Configurações da Conta</CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Gerencie suas preferências e configurações
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center py-12">
                  <Settings className="w-12 h-12 text-miun-orange mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Configurações
                  </h3>
                  <p className="text-miun-text-secondary mb-4">
                    Personalize suas preferências e configurações de conta
                  </p>
                  <Button className="premium-gradient text-white">
                    Em Breve
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}