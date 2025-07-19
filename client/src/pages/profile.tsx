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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { UserProfile, SearchHistory, Category } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function Profile() {
  
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({
    displayName: '',
    bio: '',
    location: '',
    email: '',
    phone: '',
  });
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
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

  // Fetch user's current category preferences
  const { data: userPreferences } = useQuery<Category[]>({
    queryKey: ['/api/user/category-preferences'],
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

  // Category preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (categoryIds: number[]) => {
      return await apiRequest('POST', '/api/user/category-preferences', { categoryIds });
    },
    onSuccess: () => {
      toast({
        title: "Preferências atualizadas",
        description: "Suas preferências de categorias foram salvas com sucesso.",
      });
      setIsPreferencesModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/user/category-preferences'] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao salvar",
        description: error.message || "Erro ao salvar preferências",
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

  // Initialize selected categories when user preferences load
  useEffect(() => {
    if (userPreferences) {
      setSelectedCategories(userPreferences.map(cat => cat.id));
    }
  }, [userPreferences]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setLocation('/');
  };

  const handleCategoryToggle = (categoryId: number) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleSavePreferences = () => {
    updatePreferencesMutation.mutate(selectedCategories);
  };

  

  return (
    <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
      <Navbar />
      {/* Header Premium Simples */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile Card Premium */}
          <Card className="bg-gradient-to-br from-miun-card via-miun-dark/90 to-miun-dark border border-miun-border/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                {/* Avatar Premium com Glow */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-miun-orange to-miun-pink rounded-full blur-md opacity-30 scale-110"></div>
                  <Avatar className="relative w-20 h-20 border-2 border-miun-orange shadow-lg">
                    <AvatarFallback className="bg-gradient-to-br from-miun-orange to-miun-pink text-black text-2xl font-bold">
                      {profile?.displayName ? profile.displayName.charAt(0).toUpperCase() : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-black flex items-center justify-center shadow-lg">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  </div>
                </div>
                
                {/* Info do Usuário */}
                <div className="flex-1 text-center md:text-left space-y-3">
                  <div>
                    <h1 className="text-2xl font-bold text-white">
                      {profile?.displayName || 'Usuário'}
                    </h1>
                    <p className="text-miun-text-secondary">
                      {profile?.bio || 'Membro da comunidade Miun'}
                    </p>
                    {profile?.location && (
                      <p className="text-sm text-miun-text-muted flex items-center justify-center md:justify-start gap-1 mt-1">
                        <MapPin className="w-4 h-4" />
                        {profile.location}
                      </p>
                    )}
                  </div>
                  
                  {/* Stats Premium */}
                  <div className="flex justify-center md:justify-start gap-8">
                    <div className="text-center group cursor-pointer">
                      <div className="text-xl font-bold gradient-text group-hover:scale-105 transition-transform">{stats?.totalFavorites || 0}</div>
                      <div className="text-xs text-miun-text-secondary group-hover:text-miun-orange transition-colors">Favoritos</div>
                    </div>
                    <div className="text-center group cursor-pointer">
                      <div className="text-xl font-bold gradient-text group-hover:scale-105 transition-transform">{stats?.totalSearches || 0}</div>
                      <div className="text-xs text-miun-text-secondary group-hover:text-miun-orange transition-colors">Buscas</div>
                    </div>
                    <div className="text-center group cursor-pointer">
                      <div className="flex items-center justify-center gap-1">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <div className="text-xl font-bold text-green-400 group-hover:scale-105 transition-transform">Online</div>
                      </div>
                      <div className="text-xs text-miun-text-secondary group-hover:text-green-400 transition-colors">Status</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
      {/* Profile Content */}
      <section className="px-4 sm:px-6 lg:px-8 pt-[10px] pb-[10px] pl-[32px] pr-[32px]">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-6">
            {/* Profile Information */}
              <Card className="bg-gradient-to-br from-miun-card to-miun-dark/80 border border-miun-border/50 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <User className="w-5 h-5 text-miun-orange" />
                    Informações do Perfil
                  </CardTitle>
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

              {/* Categorias Favoritas Premium */}
              <Card className="bg-gradient-to-br from-miun-card to-miun-dark/80 border border-miun-border/50 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <Star className="w-5 h-5 text-miun-orange animate-pulse" />
                    Categorias Favoritas
                  </CardTitle>
                  <p className="text-sm text-miun-text-secondary">
                    Personalize sua experiência selecionando suas categorias preferidas
                  </p>
                </CardHeader>
                <CardContent>
                  {userPreferences && userPreferences.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {userPreferences.map((category) => (
                          <div
                            key={category.id}
                            className="px-4 py-2 bg-gradient-to-r from-miun-orange to-miun-pink text-white text-sm font-semibold rounded-full shadow-lg border border-miun-orange/20 hover:shadow-xl transition-all duration-300"
                            style={{
                              background: 'linear-gradient(135deg, #FF5E3A 0%, #FD2062 100%)',
                              boxShadow: '0 4px 15px rgba(255, 94, 58, 0.3)'
                            }}
                          >
                            {category.name}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Star className="w-8 h-8 text-miun-text-muted mx-auto mb-2" />
                      <p className="text-miun-text-secondary text-sm">
                        Nenhuma categoria selecionada ainda
                      </p>
                    </div>
                  )}
                  
                  <Dialog open={isPreferencesModalOpen} onOpenChange={setIsPreferencesModalOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full mt-4 gradient-bg hover:opacity-90">
                        <Settings className="w-4 h-4 mr-2" />
                        Editar Preferências
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md bg-miun-card border-miun-border">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Star className="w-5 h-5 text-miun-orange" />
                          Editar Preferências de Categorias
                        </DialogTitle>
                        <DialogDescription>
                          Selecione suas categorias favoritas para personalizar sua experiência no Miun
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="mt-4 space-y-3 max-h-80 overflow-y-auto">
                        {categories?.map((category) => (
                          <div
                            key={category.id}
                            className="flex items-center space-x-3 p-3 rounded-lg border border-miun-border/50 bg-miun-dark/30 hover:border-miun-orange/70 hover:bg-miun-dark/50 transition-all duration-300 cursor-pointer group"
                            onClick={() => handleCategoryToggle(category.id)}
                          >
                            <input
                              type="checkbox"
                              checked={selectedCategories.includes(category.id)}
                              onChange={() => handleCategoryToggle(category.id)}
                              className="w-4 h-4 rounded border-miun-border bg-miun-dark text-miun-orange focus:ring-miun-orange/50 focus:ring-2 transition-all"
                            />
                            <label className="flex-1 text-sm font-medium text-miun-text-secondary group-hover:text-white transition-colors cursor-pointer">
                              {category.name}
                            </label>
                          </div>
                        ))}
                      </div>
                      
                      <div className="flex gap-3 mt-6">
                        <Button
                          variant="outline"
                          onClick={() => setIsPreferencesModalOpen(false)}
                          className="flex-1 border-miun-border text-miun-text-secondary hover:text-white"
                        >
                          Cancelar
                        </Button>
                        <Button
                          onClick={handleSavePreferences}
                          disabled={updatePreferencesMutation.isPending}
                          className="flex-1 gradient-bg hover:opacity-90"
                        >
                          {updatePreferencesMutation.isPending ? "Salvando..." : "Salvar"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>

              {/* Buscas Recentes Premium */}
              <Card className="bg-gradient-to-br from-miun-card to-miun-dark/80 border border-miun-border/50 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <Search className="w-5 h-5 text-miun-text-secondary" />
                    Histórico de Buscas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {stats?.recentSearches && stats.recentSearches.length > 0 ? (
                    <div className="space-y-2">
                      {stats.recentSearches.slice(0, 5).map((search, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-4 rounded-xl bg-miun-dark/40 border border-miun-border/50 hover:border-miun-orange/70 hover:bg-miun-dark/60 transition-all duration-300 cursor-pointer group shadow-sm hover:shadow-md"
                        >
                          <div className="flex items-center gap-3">
                            <Search className="w-4 h-4 text-miun-text-muted group-hover:text-miun-orange transition-colors" />
                            <span className="text-sm text-white group-hover:text-miun-orange transition-colors">{search.query}</span>
                          </div>
                          <span className="text-xs text-miun-text-secondary bg-miun-dark/50 px-2 py-1 rounded-md">
                            {new Date(search.createdAt).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Search className="w-8 h-8 text-miun-text-muted mx-auto mb-2" />
                      <p className="text-miun-text-secondary text-sm">
                        Nenhuma busca realizada ainda
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
        </div>
      </section>
      <Footer />
      <BottomNavigation />
    </div>
  );
}
