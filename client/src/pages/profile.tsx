import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, MapPin, Star, Heart, Settings, LogOut, Edit, Calendar } from 'lucide-react';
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
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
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

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (profileData: Partial<UserProfile>) => {
      if (profile) {
        return await apiRequest('PUT', '/api/profile', profileData);
      } else {
        return await apiRequest('POST', '/api/profile', profileData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/stats'] });
      setIsEditing(false);
      toast({
        title: "Perfil atualizado",
        description: "Suas informações foram salvas com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o perfil. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  // Initialize edit form when profile loads
  useEffect(() => {
    if (profile) {
      setEditForm({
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

  const handleSaveProfile = () => {
    updateProfileMutation.mutate(editForm);
  };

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
                {user?.fullName?.charAt(0) || user?.username?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-3xl font-bold mb-2">
                {user?.fullName || user?.username || 'Usuário'}
              </h2>
              <div className="flex items-center justify-center md:justify-start text-miun-text-secondary mb-4">
                <MapPin className="w-4 h-4 mr-2" />
                <span>{user?.location || 'Localização não definida'}</span>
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
                      {stats.totalReviews}
                    </div>
                    <div className="text-sm text-miun-text-secondary">Avaliações</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-orange-500">
                      {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '0.0'}
                    </div>
                    <div className="text-sm text-miun-text-secondary">Nota média</div>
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
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-miun-text-secondary">
                      Nome de usuário
                    </label>
                    <p className="text-white">{user?.username || 'Não definido'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-miun-text-secondary">
                      Email
                    </label>
                    <p className="text-white">{user?.email || 'Não definido'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-miun-text-secondary">
                      Nome completo
                    </label>
                    <p className="text-white">{user?.fullName || 'Não definido'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-miun-text-secondary">
                      Localização
                    </label>
                    <p className="text-white">{user?.location || 'Não definida'}</p>
                  </div>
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
