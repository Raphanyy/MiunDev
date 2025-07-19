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
    <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
      <Navbar />

      {/* Header */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* Avatar */}
            <Avatar className="w-24 h-24">
              <AvatarFallback className="bg-miun-card text-2xl">
                {profile?.displayName?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-3xl font-bold mb-2">
                {profile?.displayName || 'Usuário'}
              </h2>
              <div className="flex items-center justify-center md:justify-start text-miun-text-secondary mb-4">
                <MapPin className="w-4 h-4 mr-2" />
                <span>{profile?.location || 'Localização não definida'}</span>
              </div>

              {/* Stats */}
              {stats && (
                <div className="flex gap-6 justify-center md:justify-start">
                  <div className="text-center">
                    <div className="text-xl font-bold text-orange-500">
                      {stats.totalFavorites}
                    </div>
                    <div className="text-sm text-miun-text-secondary">Favoritos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-orange-500">
                      {stats.totalSearches || 0}
                    </div>
                    <div className="text-sm text-miun-text-secondary">Buscas</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-orange-500">
                      {stats.recentSearches?.length || 0}
                    </div>
                    <div className="text-sm text-miun-text-secondary">Recentes</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex border-b border-miun-border mb-6">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center px-6 py-3 font-medium transition-colors ${
                  activeTab === id
                    ? 'text-orange-500 border-b-2 border-orange-500'
                    : 'text-miun-text-secondary hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {label}
              </button>
            ))}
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

              {/* Categorias Favoritas */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-miun-orange" />
                    Categorias Favoritas
                  </CardTitle>
                  <p className="text-sm text-miun-text-secondary">
                    Selecione suas categorias de interesse para receber recomendações personalizadas
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {categories?.map((category) => (
                      <div
                        key={category.id}
                        className="flex items-center space-x-2 p-3 rounded-lg border border-miun-border hover:border-miun-orange/50 transition-colors cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          id={`category-${category.id}`}
                          className="w-4 h-4 rounded border-miun-border bg-miun-dark text-miun-orange focus:ring-miun-orange"
                        />
                        <label
                          htmlFor={`category-${category.id}`}
                          className="flex-1 text-sm font-medium text-miun-text-secondary group-hover:text-white transition-colors cursor-pointer"
                        >
                          {category.name}
                        </label>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full mt-4 gradient-bg hover:opacity-90">
                    Salvar Preferências
                  </Button>
                </CardContent>
              </Card>

              {/* Estatísticas Premium */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-miun-orange/10 to-miun-pink/10 border-miun-orange/20">
                  <CardContent className="p-4 text-center">
                    <Heart className="w-6 h-6 text-miun-orange mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">{stats?.totalFavorites || 0}</div>
                    <div className="text-sm text-miun-text-secondary">Favoritos</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-br from-miun-pink/10 to-miun-orange/10 border-miun-pink/20">
                  <CardContent className="p-4 text-center">
                    <Star className="w-6 h-6 text-miun-pink mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">{stats?.totalSearches || 0}</div>
                    <div className="text-sm text-miun-text-secondary">Buscas</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-purple-500/20">
                  <CardContent className="p-4 text-center">
                    <Calendar className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">
                      {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('pt-BR').split('/')[1] : '0'}
                    </div>
                    <div className="text-sm text-miun-text-secondary">Membro desde</div>
                  </CardContent>
                </Card>
              </div>

              {/* Buscas Recentes */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="w-5 h-5 text-miun-text-secondary" />
                    Buscas Recentes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {stats?.recentSearches && stats.recentSearches.length > 0 ? (
                    <div className="space-y-2">
                      {stats.recentSearches.slice(0, 5).map((search, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 rounded-lg bg-miun-dark/50 border border-miun-border/50"
                        >
                          <span className="text-sm text-white">{search.query}</span>
                          <span className="text-xs text-miun-text-secondary">
                            {new Date(search.createdAt).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Search className="w-8 h-8 text-miun-text-muted mx-auto mb-2" />
                      <p className="text-miun-text-secondary text-sm">
                        Nenhuma busca realizada ainda
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}


        </div>
      </section>

      <Footer />
      <BottomNavigation />
    </div>
  );
}
