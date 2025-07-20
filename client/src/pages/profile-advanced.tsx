import { useState, useRef } from 'react';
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
  MapPin,
  Tags,
  Check,
  Upload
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import LogoutButton from '@/components/LogoutButton';
import { updateProfileSchema, updatePasswordSchema, updateUserCategoriesSchema, type UpdateProfileData, type UpdatePasswordData, type UpdateUserCategoriesData } from '@shared/schema';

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

interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description: string | null;
  businessCount: number | null;
}

interface UserCategoriesResponse {
  allCategories: Category[];
  selectedCategories: Category[];
  selectedCategoryIds: number[];
}

export default function ProfileAdvanced() {
  const [, setLocation] = useLocation();
  const [editMode, setEditMode] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('auth_token');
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
      fullName: userProfile?.fullName || '',
      displayName: userProfile?.displayName || '',
      email: userProfile?.email || '',
      phone: userProfile?.phone || '',
      bio: userProfile?.bio || '',
      profilePicture: userProfile?.profilePicture || '',
      location: userProfile?.location || '',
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
      
      // Clear preview after successful save
      if (previewImage) {
        URL.revokeObjectURL(previewImage);
      }
      setPreviewImage(null);
      setPendingImageFile(null);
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

  // Upload image function
  const handleImageUpload = async (file: File) => {
    setUploadingImage(true);
    try {
      const token = getAuthToken();
      if (!token) throw new Error('Token não encontrado');

      const formData = new FormData();
      formData.append('profileImage', file);

      const response = await fetch('/api/upload/profile-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Erro ao fazer upload da imagem');
      }

      const result = await response.json();
      
      // Update form with new image URL but keep preview
      profileForm.setValue('profilePicture', result.imageUrl);
      
      toast({
        title: "Sucesso",
        description: "Imagem carregada! Clique em 'Salvar Alterações' para confirmar.",
      });

      // Keep preview visible - don't clear it here
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Erro",
        description: "Erro ao fazer upload da imagem",
        variant: "destructive",
      });
      // Reset preview only on error
      if (previewImage) {
        URL.revokeObjectURL(previewImage);
      }
      setPreviewImage(null);
      setPendingImageFile(null);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Erro",
          description: "Apenas arquivos de imagem são permitidos",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Erro",
          description: "A imagem deve ter no máximo 5MB",
          variant: "destructive",
        });
        return;
      }

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setPreviewImage(previewUrl);
      setPendingImageFile(file);

      // Upload the image
      handleImageUpload(file);
    }
  };

  const onProfileSubmit = (data: UpdateProfileData) => {
    updateProfileMutation.mutate(data);
  };

  const onPasswordSubmit = (data: UpdatePasswordData) => {
    updatePasswordMutation.mutate(data);
  };

  // Fetch user categories
  const { data: userCategoriesData, isLoading: categoriesLoading } = useQuery<UserCategoriesResponse>({
    queryKey: ['/api/profile/categories'],
    queryFn: async () => {
      const token = getAuthToken();
      if (!token) throw new Error('Token não encontrado');
      
      const response = await fetch('/api/profile/categories', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Erro ao carregar categorias');
      }
      
      const data = await response.json();
      setSelectedCategoryIds(data.selectedCategoryIds || []);
      return data;
    },
  });

  // Update categories mutation
  const updateCategoriesMutation = useMutation({
    mutationFn: async (categoryIds: number[]) => {
      const token = getAuthToken();
      if (!token) throw new Error('Token não encontrado');
      
      const response = await fetch('/api/profile/categories', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ categoryIds }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao atualizar categorias');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Preferências salvas!',
        description: 'Suas categorias de interesse foram atualizadas.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/profile/categories'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Erro ao salvar',
        description: error.message,
        variant: 'destructive',
      });
    },
  });



  const handleCategoryToggle = (categoryId: number) => {
    setSelectedCategoryIds(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  const handleSaveCategories = () => {
    updateCategoriesMutation.mutate(selectedCategoryIds);
  };

  const handleEditToggle = () => {
    if (editMode) {
      setEditMode(false);
      profileForm.reset();
      // Clear preview when canceling edit
      setPreviewImage(null);
      setPendingImageFile(null);
      // Clear any pending URL objects to avoid memory leaks
      if (previewImage) {
        URL.revokeObjectURL(previewImage);
      }
    } else {
      setEditMode(true);
      // Update form with current values
      profileForm.setValue('fullName', userProfile?.fullName || '');
      profileForm.setValue('displayName', userProfile?.displayName || '');
      profileForm.setValue('email', userProfile?.email || '');
      profileForm.setValue('phone', userProfile?.phone || '');
      profileForm.setValue('bio', userProfile?.bio || '');
      profileForm.setValue('profilePicture', userProfile?.profilePicture || '');
      profileForm.setValue('location', userProfile?.location || '');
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
                    <AvatarImage src={previewImage || userProfile.profilePicture || undefined} />
                    <AvatarFallback className="bg-miun-card text-2xl">
                      {userProfile.displayName?.charAt(0) || userProfile.username.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  {previewImage && (
                    <div className="absolute -top-1 -right-1 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                      Prévia
                    </div>
                  )}
                  {editMode && (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        className="absolute -bottom-2 -right-2 rounded-full p-2 bg-orange-500 hover:bg-orange-600"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage}
                      >
                        {uploadingImage ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        ) : (
                          <Camera className="w-4 h-4" />
                        )}
                      </Button>
                      {previewImage && (
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          className="absolute -top-2 -left-2 rounded-full p-1 w-6 h-6"
                          onClick={() => {
                            URL.revokeObjectURL(previewImage);
                            setPreviewImage(null);
                            setPendingImageFile(null);
                            profileForm.setValue('profilePicture', userProfile?.profilePicture || '');
                          }}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      )}
                      {!previewImage && userProfile?.profilePicture && editMode && (
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          className="absolute -top-2 -left-2 rounded-full p-1 w-6 h-6"
                          onClick={() => {
                            profileForm.setValue('profilePicture', '');
                            toast({
                              title: "Foto removida",
                              description: "Clique em 'Salvar Alterações' para confirmar a remoção.",
                            });
                          }}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      )}
                    </>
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
                  {previewImage && editMode && (
                    <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                      <p className="text-green-400 text-sm">
                        Nova foto selecionada! Clique em "Salvar Alterações" para confirmar.
                      </p>
                    </div>
                  )}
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

          {/* Tabs for different sections */}
          <Tabs defaultValue="personal" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-miun-card/50 border-miun-border/20">
              <TabsTrigger value="personal" className="data-[state=active]:bg-orange-500">Pessoal</TabsTrigger>
              <TabsTrigger value="preferences" className="data-[state=active]:bg-orange-500">Preferências</TabsTrigger>
              <TabsTrigger value="security" className="data-[state=active]:bg-orange-500">Segurança</TabsTrigger>
            </TabsList>

            {/* Personal Information Tab */}
            <TabsContent value="personal" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                        name="fullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">Nome completo</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Seu nome completo"
                                className="!bg-black !text-white border-miun-border/20"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={profileForm.control}
                        name="displayName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">Nome de exibição</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Como você quer ser chamado"
                                className="!bg-black !text-white border-miun-border/20"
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
                                className="!bg-black !text-white border-miun-border/20"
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
                                className="!bg-black !text-white border-miun-border/20"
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
                                className="!bg-black !text-white border-miun-border/20 min-h-[100px]"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={profileForm.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white">Localização</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Sua cidade, estado"
                                className="!bg-black !text-white border-miun-border/20"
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
                      <label className="text-sm font-medium text-miun-text-secondary">Nome completo</label>
                      <p className="text-white">{userProfile.fullName || 'Não definido'}</p>
                    </div>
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
                    <div>
                      <label className="text-sm font-medium text-miun-text-secondary">Localização</label>
                      <p className="text-white">{userProfile.location || 'Não definida'}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

                {/* Placeholder for additional personal info */}
                <Card className="bg-miun-card/50 backdrop-blur-sm border-miun-border/20">
                  <CardHeader>
                    <CardTitle className="text-white">Estatísticas</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-miun-text-secondary">Favoritos</span>
                      <Badge variant="secondary">0</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-miun-text-secondary">Avaliações</span>
                      <Badge variant="secondary">0</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-miun-text-secondary">Membro desde</span>
                      <span className="text-white text-sm">
                        {userProfile ? new Date(userProfile.createdAt).toLocaleDateString('pt-BR') : '-'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Preferences Tab */}
            <TabsContent value="preferences" className="space-y-6">
              <Card className="bg-miun-card/50 backdrop-blur-sm border-miun-border/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Tags className="w-5 h-5" />
                    Categorias de Interesse
                  </CardTitle>
                  <CardDescription className="text-miun-text-secondary">
                    Selecione as categorias que você gosta de explorar. Isso nos ajudará a personalizar suas recomendações.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {userCategoriesData?.allCategories === undefined ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                    </div>
                  ) : userCategoriesData && userCategoriesData.allCategories.length > 0 ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {userCategoriesData.allCategories.map((category: Category) => (
                          <div
                            key={category.id}
                            className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                              selectedCategoryIds.includes(category.id)
                                ? 'border-orange-500 bg-orange-500/10'
                                : 'border-miun-border/20 bg-miun-card/30 hover:border-orange-500/50'
                            }`}
                            onClick={() => handleCategoryToggle(category.id)}
                          >
                            <div className="flex items-center space-x-3">
                              <div className="text-2xl">{category.icon}</div>
                              <div className="flex-1">
                                <h3 className="text-white font-medium">{category.name}</h3>
                                {category.description && (
                                  <p className="text-miun-text-secondary text-sm mt-1">
                                    {category.description}
                                  </p>
                                )}
                                {category.businessCount && (
                                  <p className="text-orange-400 text-xs mt-1">
                                    {category.businessCount} estabelecimentos
                                  </p>
                                )}
                              </div>
                              {selectedCategoryIds.includes(category.id) && (
                                <Check className="w-5 h-5 text-orange-500" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-miun-border/20">
                        <p className="text-miun-text-secondary text-sm">
                          {selectedCategoryIds.length} categoria(s) selecionada(s)
                        </p>
                        <Button
                          onClick={handleSaveCategories}
                          className="bg-gradient-to-r from-orange-500 to-pink-500"
                          disabled={updateCategoriesMutation.isPending}
                        >
                          {updateCategoriesMutation.isPending ? 'Salvando...' : 'Salvar Preferências'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-miun-text-secondary text-center py-8">
                      Erro ao carregar categorias
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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

                {/* Session Management */}
                <Card className="bg-miun-card/50 backdrop-blur-sm border-miun-border/20">
                  <CardHeader>
                    <CardTitle className="text-white">Sessão</CardTitle>
                    <CardDescription className="text-miun-text-secondary">
                      Gerencie sua sessão atual
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <LogoutButton variant="outline" showText={true} />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Hidden file input for image upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/*"
        style={{ display: 'none' }}
      />

      <Footer />
      <BottomNavigation />
    </div>
  );
}