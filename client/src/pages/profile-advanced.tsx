import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Camera, 
  Heart, 
  Settings, 
  Trash2, 
  Edit3,
  Save,
  X,
  MapPin
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { BottomNavigation } from '@/components/bottom-navigation';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { updateProfileSchema, updatePasswordSchema, type UpdateProfileData, type UpdatePasswordData } from '@shared/schema';

interface UserProfile {
  id: number;
  username: string;
  displayName: string | null;
  email: string;
  phone: string | null;
  bio: string | null;
  profilePicture: string | null;
  fullName: string | null;
  location: string | null;
  createdAt: Date;
}

export default function ProfileAdvanced() {
  const [, setLocation] = useLocation();
  const [editMode, setEditMode] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('authToken');
  };

  // Fetch user profile
  const { data: userProfile, isLoading } = useQuery<UserProfile>({
    queryKey: ['/api/profile'],
    queryFn: async () => {
      const token = getAuthToken();
      if (!token) throw new Error('Token não encontrado');
      
      const response = await fetch('/api/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Erro ao carregar perfil');
      }
      
      return response.json();
    },
  });

  // Profile update form
  const profileForm = useForm<UpdateProfileData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      displayName: userProfile?.displayName || '',
      email: userProfile?.email || '',
      phone: userProfile?.phone || '',
      bio: userProfile?.bio || '',
      profilePicture: userProfile?.profilePicture || '',
    },
  });

  // Password update form
  const passwordForm = useForm<UpdatePasswordData>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: UpdateProfileData) => {
      const token = getAuthToken();
      if (!token) throw new Error('Token não encontrado');
      
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao atualizar perfil');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Perfil atualizado!',
        description: 'Suas informações foram salvas com sucesso.',
      });
      setEditMode(false);
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro ao atualizar',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Update password mutation
  const updatePasswordMutation = useMutation({
    mutationFn: async (data: UpdatePasswordData) => {
      const token = getAuthToken();
      if (!token) throw new Error('Token não encontrado');
      
      const response = await fetch('/api/profile/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao alterar senha');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Senha alterada!',
        description: 'Sua senha foi atualizada com sucesso.',
      });
      setShowPasswordDialog(false);
      passwordForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: 'Erro ao alterar senha',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const onProfileSubmit = (data: UpdateProfileData) => {
    updateProfileMutation.mutate(data);
  };

  const onPasswordSubmit = (data: UpdatePasswordData) => {
    updatePasswordMutation.mutate(data);
  };

  const handleEditToggle = () => {
    if (editMode) {
      setEditMode(false);
      profileForm.reset();
    } else {
      setEditMode(true);
      // Update form with current values
      profileForm.setValue('displayName', userProfile?.displayName || '');
      profileForm.setValue('email', userProfile?.email || '');
      profileForm.setValue('phone', userProfile?.phone || '');
      profileForm.setValue('bio', userProfile?.bio || '');
      profileForm.setValue('profilePicture', userProfile?.profilePicture || '');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Erro ao carregar perfil</h2>
            <Button onClick={() => setLocation('/login')}>
              Fazer Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-miun-black text-white pb-16 md:pb-0">
      <Navbar />

      {/* Header */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Meu Perfil</h1>
            <Button
              onClick={handleEditToggle}
              variant={editMode ? "outline" : "default"}
              className={editMode ? "border-orange-500 text-orange-500" : "bg-gradient-to-r from-orange-500 to-pink-500"}
            >
              {editMode ? <X className="w-4 h-4 mr-2" /> : <Edit3 className="w-4 h-4 mr-2" />}
              {editMode ? 'Cancelar' : 'Editar Perfil'}
            </Button>
          </div>

          {/* Profile Header */}
          <Card className="bg-miun-card/50 backdrop-blur-sm border-miun-border/20 mb-8">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="relative">
                  <Avatar className="w-24 h-24">
                    <AvatarImage src={userProfile.profilePicture || undefined} />
                    <AvatarFallback className="bg-miun-card text-2xl">
                      {userProfile.displayName?.charAt(0) || userProfile.username.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  {editMode && (
                    <Button
                      size="sm"
                      className="absolute -bottom-2 -right-2 rounded-full p-2 bg-orange-500 hover:bg-orange-600"
                    >
                      <Camera className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-2xl font-bold mb-2">
                    {userProfile.displayName || userProfile.username}
                  </h2>
                  <div className="flex items-center justify-center md:justify-start text-miun-text-secondary mb-2">
                    <User className="w-4 h-4 mr-2" />
                    <span>@{userProfile.username}</span>
                  </div>
                  {userProfile.bio && (
                    <p className="text-miun-text-secondary mb-4">{userProfile.bio}</p>
                  )}
                  {userProfile.location && (
                    <div className="flex items-center justify-center md:justify-start text-miun-text-secondary">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span>{userProfile.location}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Personal Information */}
            <Card className="bg-miun-card/50 backdrop-blur-sm border-miun-border/20">
              <CardHeader>
                <CardTitle className="text-white">Informações Pessoais</CardTitle>
                <CardDescription className="text-miun-text-secondary">
                  Gerencie seus dados pessoais
                </CardDescription>
              </CardHeader>
              <CardContent>
                {editMode ? (
                  <Form {...profileForm}>
                    <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                      <FormField
                        control={profileForm.control}
                        name="displayName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">Nome de exibição</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Como você quer ser chamado"
                                className="bg-miun-card/50 border-miun-border/20 text-white"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={profileForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">E-mail</FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                placeholder="seu@email.com"
                                className="bg-miun-card/50 border-miun-border/20 text-white"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={profileForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">Telefone</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="(11) 99999-9999"
                                className="bg-miun-card/50 border-miun-border/20 text-white"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={profileForm.control}
                        name="bio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">Bio</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Conte um pouco sobre você..."
                                className="bg-miun-card/50 border-miun-border/20 text-white min-h-[100px]"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white"
                        disabled={updateProfileMutation.isPending}
                      >
                        {updateProfileMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
                      </Button>
                    </form>
                  </Form>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-miun-text-secondary">Nome de exibição</label>
                      <p className="text-white">{userProfile.displayName || 'Não definido'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-miun-text-secondary">E-mail</label>
                      <p className="text-white">{userProfile.email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-miun-text-secondary">Telefone</label>
                      <p className="text-white">{userProfile.phone || 'Não definido'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-miun-text-secondary">Bio</label>
                      <p className="text-white">{userProfile.bio || 'Não definida'}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Security & Settings */}
            <div className="space-y-6">
              {/* Security */}
              <Card className="bg-miun-card/50 backdrop-blur-sm border-miun-border/20">
                <CardHeader>
                  <CardTitle className="text-white">Segurança</CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Gerencie sua segurança e privacidade
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start border-miun-border text-white hover:bg-miun-card/50"
                      >
                        <Lock className="w-4 h-4 mr-2" />
                        Alterar senha
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-miun-card border-miun-border">
                      <DialogHeader>
                        <DialogTitle className="text-white">Alterar Senha</DialogTitle>
                        <DialogDescription className="text-miun-text-secondary">
                          Digite sua senha atual e escolha uma nova senha
                        </DialogDescription>
                      </DialogHeader>
                      <Form {...passwordForm}>
                        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                          <FormField
                            control={passwordForm.control}
                            name="currentPassword"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-white">Senha atual</FormLabel>
                                <FormControl>
                                  <Input
                                    type="password"
                                    className="bg-miun-card/50 border-miun-border/20 text-white"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={passwordForm.control}
                            name="newPassword"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-white">Nova senha</FormLabel>
                                <FormControl>
                                  <Input
                                    type="password"
                                    className="bg-miun-card/50 border-miun-border/20 text-white"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={passwordForm.control}
                            name="confirmPassword"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-white">Confirmar nova senha</FormLabel>
                                <FormControl>
                                  <Input
                                    type="password"
                                    className="bg-miun-card/50 border-miun-border/20 text-white"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <Button
                            type="submit"
                            className="w-full bg-gradient-to-r from-orange-500 to-pink-500"
                            disabled={updatePasswordMutation.isPending}
                          >
                            {updatePasswordMutation.isPending ? 'Alterando...' : 'Alterar Senha'}
                          </Button>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="bg-red-900/20 backdrop-blur-sm border-red-500/20">
                <CardHeader>
                  <CardTitle className="text-red-400">Zona de Perigo</CardTitle>
                  <CardDescription className="text-red-300/70">
                    Ações irreversíveis em sua conta
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start border-red-500/50 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Excluir conta
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-miun-card border-red-500/50">
                      <DialogHeader>
                        <DialogTitle className="text-red-400">Excluir Conta</DialogTitle>
                        <DialogDescription className="text-red-300/70">
                          Esta ação é irreversível. Todos os seus dados serão perdidos permanentemente.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <p className="text-white text-sm">
                          Tem certeza que deseja excluir sua conta? Digite <strong>DELETAR</strong> para confirmar:
                        </p>
                        <Input
                          placeholder="Digite DELETAR"
                          className="bg-miun-card/50 border-red-500/50 text-white"
                        />
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setShowDeleteDialog(false)}
                            className="flex-1"
                          >
                            Cancelar
                          </Button>
                          <Button
                            variant="destructive"
                            className="flex-1 bg-red-600 hover:bg-red-700"
                          >
                            Excluir Conta
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <BottomNavigation />
    </div>
  );
}