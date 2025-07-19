import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, MapPin, Star, Heart, Settings, LogOut, Edit, Calendar, Pencil, Save, X, Check } from 'lucide-react';
import { useLocation } from 'wouter';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { UserProfile, SearchHistory } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function Profile() {
  const [activeTab, setActiveTab] = useState('profile');
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({
    displayName: '',
    bio: '',
    location: '',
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

  // Individual field update mutation
  const updateFieldMutation = useMutation({
    mutationFn: async ({ field, value }: { field: string; value: string }) => {
      return await apiRequest('PUT', '/api/profile', { [field]: value });
    },
    onSuccess: (_, { field }) => {
      toast({
        title: "Campo atualizado",
        description: `${field === 'displayName' ? 'Nome' : field === 'bio' ? 'Bio' : 'Localização'} atualizado com sucesso.`,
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
      });
    }
  }, [profile]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setLocation('/');
  };

  // Handlers estáveis com useCallback
  const handleStartEdit = useCallback((field: string) => {
    setEditingField(field);
  }, []);

  const handleFieldChange = useCallback((field: string, newValue: string) => {
    setEditValues(prev => ({ ...prev, [field]: newValue }));
  }, []);

  const handleSaveField = useCallback((field: string) => {
    const fieldValue = editValues[field as keyof typeof editValues];
    updateFieldMutation.mutate({ field, value: fieldValue });
  }, [editValues, updateFieldMutation]);

  const handleCancelEdit = useCallback(() => {
    if (profile) {
      setEditValues({
        displayName: profile.displayName || '',
        bio: profile.bio || '',
        location: profile.location || '',
      });
    }
    setEditingField(null);
  }, [profile]);

  // Componente para campo editável - estabilizado
  const EditableField = useCallback(({ 
    field, 
    label, 
    value, 
    type = 'input',
    placeholder 
  }: { 
    field: string; 
    label: string; 
    value: string; 
    type?: 'input' | 'textarea';
    placeholder?: string;
  }) => {
    const isEditing = editingField === field;
    const currentValue = editValues[field as keyof typeof editValues];

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-miun-text-secondary">
            {label}
          </label>
          {!isEditing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleStartEdit(field)}
              className="h-auto p-1 text-miun-text-secondary hover:text-white"
            >
              <Pencil className="w-4 h-4" />
            </Button>
          )}
        </div>
        
        {isEditing ? (
          <div className="space-y-2">
            {type === 'textarea' ? (
              <Textarea
                key={`${field}-textarea`}
                value={currentValue}
                onChange={(e) => handleFieldChange(field, e.target.value)}
                placeholder={placeholder}
                className="bg-miun-dark border-miun-border text-white resize-none"
                rows={3}
                autoFocus
              />
            ) : (
              <Input
                key={`${field}-input`}
                value={currentValue}
                onChange={(e) => handleFieldChange(field, e.target.value)}
                placeholder={placeholder}
                className="bg-miun-dark border-miun-border text-white"
                autoFocus
              />
            )}
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => handleSaveField(field)}
                disabled={updateFieldMutation.isPending}
                className="gradient-bg hover:opacity-90"
              >
                <Check className="w-4 h-4 mr-1" />
                Salvar
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleCancelEdit}
                className="border-miun-border text-miun-text-secondary hover:text-white"
              >
                <X className="w-4 h-4 mr-1" />
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-white min-h-[1.5rem] cursor-pointer" onClick={() => handleStartEdit(field)}>
            {value || <span className="text-miun-text-muted">Clique para editar</span>}
          </p>
        )}
      </div>
    );
  }, [editingField, editValues, handleStartEdit, handleFieldChange, handleSaveField, handleCancelEdit, updateFieldMutation.isPending]);

  const tabs = [
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'settings', label: 'Configurações', icon: Settings },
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
                  <EditableField
                    field="displayName"
                    label="Nome de exibição"
                    value={profile?.displayName || ''}
                    placeholder="Como você gostaria de ser chamado?"
                  />
                  <EditableField
                    field="bio"
                    label="Bio"
                    value={profile?.bio || ''}
                    type="textarea"
                    placeholder="Conte um pouco sobre você..."
                  />
                  <EditableField
                    field="location"
                    label="Localização"
                    value={profile?.location || ''}
                    placeholder="Cidade, Estado"
                  />
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle>Atividade Recente</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-miun-text-secondary">
                      Nenhuma atividade recente.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle>Configurações da Conta</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    variant="outline"
                    className="w-full justify-start border-miun-border text-miun-text-secondary hover:text-white"
                  >
                    <User className="w-4 h-4 mr-2" />
                    Editar perfil
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start border-miun-border text-miun-text-secondary hover:text-white"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Alterar localização
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start border-miun-border text-miun-text-secondary hover:text-white"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Preferências
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-miun-card border-miun-border">
                <CardHeader>
                  <CardTitle>Conta</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={handleLogout}
                    variant="destructive"
                    className="w-full justify-start"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair da conta
                  </Button>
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
