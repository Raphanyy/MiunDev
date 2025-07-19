import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, MapPin, Star, Heart, Settings, LogOut, Edit, Calendar, Pencil, Save, X, Check, Search } from 'lucide-react';
import { useLocation } from 'wouter';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { UserProfile, SearchHistory, Category } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function Profile() {
  const [activeTab, setActiveTab] = useState('profile');
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({
    displayName: '',
    bio: '',
    location: '',
    email: '',
    phone: '',
  });
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Smooth scroll effect when component mounts
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  // Fetch user profile individual
  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ['/api/profile'],
  });

  // Fetch user stats individual
  const { data: stats } = useQuery<{
    totalFavorites: number;
    totalSearches: number;
    recentSearches: SearchHistory[];
  }>({
    queryKey: ['/api/user/stats'],
  });

  // Fetch categories for preferences
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  // Individual field update mutation
  const updateFieldMutation = useMutation({
    mutationFn: async ({ field, value }: { field: string; value: string }) => {
      return await apiRequest('PUT', '/api/profile', { [field]: value });
    },
    onSuccess: (_, { field }) => {
      const fieldNames: { [key: string]: string } = {
        displayName: 'Nome',
        bio: 'Bio',
        location: 'Localização',
        email: 'Email',
        phone: 'Celular'
      };
      toast({
        title: "Campo atualizado",
        description: `${fieldNames[field] || 'Campo'} atualizado com sucesso.`,
      });
      setEditingField(null);
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao atualizar",
        description: error.message || "Erro ao salvar alteração",
        variant: "destructive",
      });
    },
  });

  // Initialize edit values when profile loads
  useEffect(() => {
    if (profile) {
      setEditValues({
        displayName: profile.displayName || '',
        bio: profile.bio || '',
        location: profile.location || '',
        email: profile.email || '',
        phone: profile.phone || '',
      });
    }
  }, [profile]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setLocation('/');
  };

  // Componente simples para evitar problemas de estado

  const tabs = [
    { id: 'profile', label: 'Perfil', icon: User },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900/30 to-black text-white pb-16 md:pb-0 overflow-hidden">
      <Navbar />

      {/* Premium Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-miun-orange/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-miun-pink/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-500/5 rounded-full blur-2xl animate-pulse delay-500"></div>
      </div>

      {/* Premium Header Section */}
      <section className="relative py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Ultra Premium Profile Card */}
          <div className="relative mb-12">
            {/* Glowing Border Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-miun-orange via-miun-pink to-purple-500 rounded-3xl blur-sm opacity-75 animate-pulse"></div>
            
            <Card className="relative bg-gradient-to-br from-miun-card/95 via-miun-dark/95 to-black/95 backdrop-blur-xl border-0 rounded-3xl shadow-2xl">
              <CardContent className="p-10">
                <div className="flex flex-col lg:flex-row items-center gap-10">
                  {/* Ultra Premium Avatar */}
                  <div className="relative">
                    {/* Outer Glow Ring */}
                    <div className="absolute inset-0 bg-gradient-to-r from-miun-orange via-miun-pink to-purple-500 rounded-full blur-lg opacity-60 animate-pulse scale-110"></div>
                    
                    {/* Middle Ring */}
                    <div className="absolute inset-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full blur-md opacity-40 animate-pulse scale-105"></div>
                    
                    {/* Avatar Container */}
                    <div className="relative">
                      <Avatar className="w-40 h-40 border-4 border-white/20 shadow-2xl">
                        <AvatarFallback className="bg-gradient-to-br from-miun-orange via-miun-pink to-purple-500 text-black text-5xl font-black">
                          {profile?.displayName ? profile.displayName.charAt(0).toUpperCase() : 'V'}
                        </AvatarFallback>
                      </Avatar>
                      
                      {/* Online Indicator */}
                      <div className="absolute -bottom-3 -right-3 w-12 h-12 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full border-4 border-black flex items-center justify-center shadow-xl">
                        <div className="w-5 h-5 bg-white rounded-full animate-pulse"></div>
                      </div>
                      
                      {/* VIP Crown */}
                      <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 px-4 py-2 rounded-full text-xs font-black text-black shadow-xl animate-bounce">
                        👑 VIP PREMIUM
                      </div>
                    </div>
                  </div>
                  
                  {/* Premium Profile Info */}
                  <div className="flex-1 space-y-6 text-center lg:text-left">
                    {/* Name & Title */}
                    <div className="space-y-3">
                      <h1 className="text-5xl font-black bg-gradient-to-r from-white via-miun-orange to-miun-pink bg-clip-text text-transparent">
                        {profile?.displayName || 'Membro VIP'}
                      </h1>
                      <div className="flex items-center justify-center lg:justify-start gap-3">
                        <div className="bg-gradient-to-r from-miun-orange to-miun-pink px-4 py-1 rounded-full text-xs font-bold text-black">
                          EXCLUSIVO
                        </div>
                        <div className="bg-gradient-to-r from-purple-500 to-blue-500 px-4 py-1 rounded-full text-xs font-bold text-white">
                          PREMIUM MEMBER
                        </div>
                      </div>
                      <p className="text-xl text-miun-text-secondary max-w-md">
                        {profile?.bio || 'Experiência premium em descoberta local'}
                      </p>
                      {profile?.location && (
                        <p className="text-miun-text-muted flex items-center justify-center lg:justify-start gap-2">
                          <MapPin className="w-5 h-5 text-miun-orange" />
                          {profile.location}
                        </p>
                      )}
                    </div>
                    
                    {/* Premium Stats Grid */}
                    <div className="grid grid-cols-4 gap-6">
                      <div className="text-center">
                        <div className="w-16 h-16 mx-auto mb-2 bg-gradient-to-br from-miun-orange/20 to-miun-pink/20 rounded-2xl flex items-center justify-center border border-miun-orange/30">
                          <Heart className="w-8 h-8 text-miun-orange" />
                        </div>
                        <div className="text-3xl font-black text-miun-orange">{stats?.totalFavorites || 0}</div>
                        <div className="text-sm text-miun-text-secondary font-medium">Favoritos</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="w-16 h-16 mx-auto mb-2 bg-gradient-to-br from-miun-pink/20 to-purple-500/20 rounded-2xl flex items-center justify-center border border-miun-pink/30">
                          <Search className="w-8 h-8 text-miun-pink" />
                        </div>
                        <div className="text-3xl font-black text-miun-pink">{stats?.totalSearches || 0}</div>
                        <div className="text-sm text-miun-text-secondary font-medium">Buscas</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="w-16 h-16 mx-auto mb-2 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-2xl flex items-center justify-center border border-purple-500/30">
                          <Star className="w-8 h-8 text-purple-400" />
                        </div>
                        <div className="text-3xl font-black text-purple-400">5.0</div>
                        <div className="text-sm text-miun-text-secondary font-medium">Rating</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="w-16 h-16 mx-auto mb-2 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-2xl flex items-center justify-center border border-emerald-500/30">
                          <Calendar className="w-8 h-8 text-emerald-400" />
                        </div>
                        <div className="text-3xl font-black text-emerald-400">VIP</div>
                        <div className="text-sm text-miun-text-secondary font-medium">Status</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Premium Navigation Tabs */}
      <section className="relative px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center mb-12">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-miun-orange/40 via-miun-pink/40 to-purple-500/40 rounded-2xl blur-lg"></div>
              <div className="relative flex bg-miun-card/90 backdrop-blur-xl rounded-2xl p-3 border-2 border-miun-orange/30 shadow-2xl">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center px-10 py-5 rounded-xl text-lg font-black transition-all duration-500 ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-miun-orange via-miun-pink to-purple-500 text-black shadow-2xl scale-110 transform'
                        : 'text-miun-text-secondary hover:text-white hover:bg-miun-dark/50 hover:scale-105 transform'
                    }`}
                  >
                    <tab.icon className="w-6 h-6 mr-4" />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* Profile Information */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle>Informações do Perfil</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Nome de exibição */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-miun-text-secondary">
                        Nome de exibição
                      </label>
                      {editingField !== 'displayName' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingField('displayName')}
                          className="h-auto p-1 text-miun-text-secondary hover:text-white"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    
                    {editingField === 'displayName' ? (
                      <div className="space-y-2">
                        <Input
                          value={editValues.displayName}
                          onChange={(e) => setEditValues(prev => ({ ...prev, displayName: e.target.value }))}
                          placeholder="Como você gostaria de ser chamado?"
                          className="bg-miun-dark border-miun-border text-white"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateFieldMutation.mutate({ field: 'displayName', value: editValues.displayName })}
                            disabled={updateFieldMutation.isPending}
                            className="gradient-bg hover:opacity-90"
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Salvar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditValues(prev => ({ ...prev, displayName: profile?.displayName || '' }));
                              setEditingField(null);
                            }}
                            className="border-miun-border text-miun-text-secondary hover:text-white"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-white min-h-[1.5rem] cursor-pointer" onClick={() => setEditingField('displayName')}>
                        {profile?.displayName || <span className="text-miun-text-muted">Clique para editar</span>}
                      </p>
                    )}
                  </div>

                  {/* Bio */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-miun-text-secondary">
                        Bio
                      </label>
                      {editingField !== 'bio' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingField('bio')}
                          className="h-auto p-1 text-miun-text-secondary hover:text-white"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    
                    {editingField === 'bio' ? (
                      <div className="space-y-2">
                        <Textarea
                          value={editValues.bio}
                          onChange={(e) => setEditValues(prev => ({ ...prev, bio: e.target.value }))}
                          placeholder="Conte um pouco sobre você..."
                          className="bg-miun-dark border-miun-border text-white resize-none"
                          rows={3}
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateFieldMutation.mutate({ field: 'bio', value: editValues.bio })}
                            disabled={updateFieldMutation.isPending}
                            className="gradient-bg hover:opacity-90"
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Salvar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditValues(prev => ({ ...prev, bio: profile?.bio || '' }));
                              setEditingField(null);
                            }}
                            className="border-miun-border text-miun-text-secondary hover:text-white"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-white min-h-[1.5rem] cursor-pointer" onClick={() => setEditingField('bio')}>
                        {profile?.bio || <span className="text-miun-text-muted">Clique para editar</span>}
                      </p>
                    )}
                  </div>

                  {/* Localização */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-miun-text-secondary">
                        Localização
                      </label>
                      {editingField !== 'location' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingField('location')}
                          className="h-auto p-1 text-miun-text-secondary hover:text-white"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    
                    {editingField === 'location' ? (
                      <div className="space-y-2">
                        <Input
                          value={editValues.location}
                          onChange={(e) => setEditValues(prev => ({ ...prev, location: e.target.value }))}
                          placeholder="Cidade, Estado"
                          className="bg-miun-dark border-miun-border text-white"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateFieldMutation.mutate({ field: 'location', value: editValues.location })}
                            disabled={updateFieldMutation.isPending}
                            className="gradient-bg hover:opacity-90"
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Salvar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditValues(prev => ({ ...prev, location: profile?.location || '' }));
                              setEditingField(null);
                            }}
                            className="border-miun-border text-miun-text-secondary hover:text-white"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-white min-h-[1.5rem] cursor-pointer" onClick={() => setEditingField('location')}>
                        {profile?.location || <span className="text-miun-text-muted">Clique para editar</span>}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-miun-text-secondary">
                        Email
                      </label>
                      {editingField !== 'email' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingField('email')}
                          className="h-auto p-1 text-miun-text-secondary hover:text-white"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    
                    {editingField === 'email' ? (
                      <div className="space-y-2">
                        <Input
                          type="email"
                          value={editValues.email}
                          onChange={(e) => setEditValues(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="seu@email.com"
                          className="bg-miun-dark border-miun-border text-white"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateFieldMutation.mutate({ field: 'email', value: editValues.email })}
                            disabled={updateFieldMutation.isPending}
                            className="gradient-bg hover:opacity-90"
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Salvar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditValues(prev => ({ ...prev, email: profile?.email || '' }));
                              setEditingField(null);
                            }}
                            className="border-miun-border text-miun-text-secondary hover:text-white"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-white min-h-[1.5rem] cursor-pointer" onClick={() => setEditingField('email')}>
                        {profile?.email || <span className="text-miun-text-muted">Clique para editar</span>}
                      </p>
                    )}
                  </div>

                  {/* Celular */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-miun-text-secondary">
                        Celular
                      </label>
                      {editingField !== 'phone' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingField('phone')}
                          className="h-auto p-1 text-miun-text-secondary hover:text-white"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    
                    {editingField === 'phone' ? (
                      <div className="space-y-2">
                        <Input
                          type="tel"
                          value={editValues.phone}
                          onChange={(e) => setEditValues(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="(11) 99999-9999"
                          className="bg-miun-dark border-miun-border text-white"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateFieldMutation.mutate({ field: 'phone', value: editValues.phone })}
                            disabled={updateFieldMutation.isPending}
                            className="gradient-bg hover:opacity-90"
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Salvar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditValues(prev => ({ ...prev, phone: profile?.phone || '' }));
                              setEditingField(null);
                            }}
                            className="border-miun-border text-miun-text-secondary hover:text-white"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-white min-h-[1.5rem] cursor-pointer" onClick={() => setEditingField('phone')}>
                        {profile?.phone || <span className="text-miun-text-muted">Clique para editar</span>}
                      </p>
                    )}
                  </div>

                  {/* Botão Sair da Conta */}
                  <div className="pt-4 border-t border-miun-border">
                    <Button
                      onClick={handleLogout}
                      variant="destructive"
                      className="w-full bg-red-600 hover:bg-red-700 text-white"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sair da Conta
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Ultra Premium Categorias Favoritas */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-miun-orange/20 via-miun-pink/20 to-purple-500/20 rounded-3xl blur-xl"></div>
                <Card className="relative bg-gradient-to-br from-miun-card/95 to-miun-dark/95 backdrop-blur-xl border-2 border-miun-orange/30 rounded-3xl shadow-2xl">
                  <CardHeader className="pb-6">
                    <CardTitle className="flex items-center gap-3 text-2xl font-black">
                      <div className="w-10 h-10 bg-gradient-to-r from-miun-orange to-miun-pink rounded-xl flex items-center justify-center">
                        <Star className="w-6 h-6 text-black" />
                      </div>
                      Preferências Exclusivas
                    </CardTitle>
                    <p className="text-miun-text-secondary text-lg">
                      Personalize sua experiência premium com categorias selecionadas
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {categories?.map((category) => (
                        <div
                          key={category.id}
                          className="group relative overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-miun-orange/10 to-miun-pink/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          <div className="relative flex items-center space-x-4 p-4 rounded-2xl border-2 border-miun-border group-hover:border-miun-orange/50 transition-all duration-300 cursor-pointer bg-miun-dark/50 backdrop-blur-sm">
                            <div className="relative">
                              <input
                                type="checkbox"
                                id={`category-${category.id}`}
                                className="w-5 h-5 rounded-lg border-2 border-miun-orange bg-transparent text-miun-orange focus:ring-2 focus:ring-miun-orange/50 focus:ring-offset-0"
                              />
                              <div className="absolute inset-0 bg-gradient-to-r from-miun-orange to-miun-pink rounded-lg opacity-20 group-hover:opacity-40 transition-opacity"></div>
                            </div>
                            <label
                              htmlFor={`category-${category.id}`}
                              className="flex-1 text-sm font-bold text-miun-text-secondary group-hover:text-white transition-colors cursor-pointer"
                            >
                              {category.name}
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-miun-orange to-miun-pink rounded-2xl blur-sm opacity-75"></div>
                      <Button className="relative w-full bg-gradient-to-r from-miun-orange via-miun-pink to-purple-500 hover:from-miun-pink hover:via-purple-500 hover:to-miun-orange text-black font-black py-4 rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-300">
                        💫 Salvar Preferências Premium
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Ultra Premium Activity Dashboard */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-miun-pink/15 via-purple-500/15 to-blue-500/15 rounded-3xl blur-2xl"></div>
                <Card className="relative bg-gradient-to-br from-miun-card/95 to-miun-dark/95 backdrop-blur-xl border-2 border-miun-pink/30 rounded-3xl shadow-2xl">
                  <CardHeader className="pb-6">
                    <CardTitle className="flex items-center gap-3 text-2xl font-black">
                      <div className="w-10 h-10 bg-gradient-to-r from-miun-pink to-purple-500 rounded-xl flex items-center justify-center">
                        <Search className="w-6 h-6 text-black" />
                      </div>
                      Atividade Exclusiva
                    </CardTitle>
                    <p className="text-miun-text-secondary text-lg">
                      Acompanhe seu histórico premium de descobertas
                    </p>
                  </CardHeader>
                  <CardContent>
                    {stats?.recentSearches && stats.recentSearches.length > 0 ? (
                      <div className="space-y-4">
                        {stats.recentSearches.slice(0, 5).map((search, index) => (
                          <div
                            key={index}
                            className="group relative overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-miun-pink/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative flex items-center justify-between p-4 rounded-2xl border border-miun-border/50 group-hover:border-miun-pink/50 transition-all duration-300 bg-miun-dark/30 backdrop-blur-sm">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gradient-to-r from-miun-pink/20 to-purple-500/20 rounded-xl flex items-center justify-center">
                                  <Search className="w-4 h-4 text-miun-pink" />
                                </div>
                                <span className="text-white font-medium">{search.query}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="px-3 py-1 bg-gradient-to-r from-miun-pink/20 to-purple-500/20 rounded-full text-xs font-bold text-miun-pink">
                                  PREMIUM
                                </div>
                                <span className="text-xs text-miun-text-secondary">
                                  {new Date(search.createdAt).toLocaleDateString('pt-BR')}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                        <div className="relative mt-6">
                          <div className="absolute inset-0 bg-gradient-to-r from-miun-pink to-purple-500 rounded-xl blur-sm opacity-50"></div>
                          <Button className="relative w-full bg-gradient-to-r from-miun-pink via-purple-500 to-blue-500 hover:from-purple-500 hover:via-blue-500 hover:to-miun-pink text-white font-black py-3 rounded-xl shadow-xl transform hover:scale-105 transition-all duration-300">
                            🔍 Ver Histórico Completo
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="relative mb-6">
                          <div className="absolute inset-0 bg-gradient-to-r from-miun-pink/20 to-purple-500/20 rounded-full blur-lg"></div>
                          <div className="relative w-20 h-20 mx-auto bg-gradient-to-br from-miun-pink/10 to-purple-500/10 rounded-2xl flex items-center justify-center border border-miun-pink/30">
                            <Search className="w-10 h-10 text-miun-pink" />
                          </div>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Comece sua Jornada</h3>
                        <p className="text-miun-text-secondary mb-6">
                          Explore estabelecimentos exclusivos e construa seu histórico premium
                        </p>
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-miun-pink to-purple-500 rounded-xl blur-sm opacity-50"></div>
                          <Button className="relative bg-gradient-to-r from-miun-pink to-purple-500 hover:from-purple-500 hover:to-miun-pink text-white font-black px-8 py-3 rounded-xl shadow-xl transform hover:scale-105 transition-all duration-300">
                            🚀 Começar Exploração
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}


        </div>
      </section>

      <Footer />
      <BottomNavigation />
    </div>
  );
}
