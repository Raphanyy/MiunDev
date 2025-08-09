import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Circle, Upload, MapPin, Store, Camera, Clock, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface BusinessSetupData {
  // Etapa 1: Informações Básicas
  name: string;
  description: string;
  
  // Etapa 2: Categoria
  categoryId: number | null;
  
  // Etapa 3: Localização
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  
  // Etapa 4: Contato
  phone: string;
  email: string;
  website?: string;
  instagram?: string;
  
  // Etapa 5: Horário de Funcionamento
  workingHours: string;
  
  // Etapa 6: Fotos
  photos: string[];
}

const STEPS = [
  {
    id: 1,
    title: 'Informações Básicas',
    description: 'Nome e descrição do seu negócio',
    icon: Store,
    fields: ['name', 'description']
  },
  {
    id: 2,
    title: 'Categoria',
    description: 'Qual tipo de negócio você possui?',
    icon: Circle,
    fields: ['categoryId']
  },
  {
    id: 3,
    title: 'Localização',
    description: 'Onde seu negócio está localizado?',
    icon: MapPin,
    fields: ['address', 'neighborhood', 'city', 'state', 'zipCode']
  },
  {
    id: 4,
    title: 'Contato',
    description: 'Como os clientes podem te encontrar?',
    icon: Phone,
    fields: ['phone', 'email', 'website', 'instagram']
  },
  {
    id: 5,
    title: 'Horário de Funcionamento',
    description: 'Quando seu negócio funciona?',
    icon: Clock,
    fields: ['workingHours']
  },
  {
    id: 6,
    title: 'Fotos',
    description: 'Adicione fotos do seu negócio',
    icon: Camera,
    fields: ['photos']
  }
];

export default function BusinessSetupWizard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<BusinessSetupData>({
    name: '',
    description: '',
    categoryId: null,
    address: '',
    neighborhood: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
    email: '',
    website: '',
    instagram: '',
    workingHours: '',
    photos: []
  });

  // Load existing business data if available
  const { data: businessData, isLoading: businessLoading } = useQuery({
    queryKey: ['/api/business/dashboard/business'],
    queryFn: async () => {
      const token = localStorage.getItem('business_auth_token');
      const response = await fetch('/api/business/dashboard/business', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch business data');
      return response.json();
    }
  });

  // Load categories
  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories']
  });

  // Load existing profile completion status
  const { data: profileStatus } = useQuery({
    queryKey: ['/api/business/dashboard/profile-status'],
    queryFn: async () => {
      const token = localStorage.getItem('business_auth_token');
      const response = await fetch('/api/business/dashboard/profile-status', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch profile status');
      return response.json();
    }
  });

  // Initialize form data when business data loads
  useEffect(() => {
    if (businessData && !businessLoading) {
      setFormData({
        name: businessData.name || '',
        description: businessData.description || '',
        categoryId: businessData.categoryId || null,
        address: businessData.address || '',
        neighborhood: businessData.neighborhood || '',
        city: businessData.city || '',
        state: businessData.state || '',
        zipCode: businessData.zipCode || '',
        phone: businessData.phone || '',
        email: businessData.email || '',
        website: businessData.website || '',
        instagram: businessData.instagram || '',
        workingHours: businessData.workingHours || '',
        photos: businessData.photos || []
      });
    }
  }, [businessData, businessLoading]);

  // Calculate progress
  const calculateProgress = () => {
    const allFields = STEPS.flatMap(step => step.fields);
    const completedFields = allFields.filter(field => {
      const value = formData[field as keyof BusinessSetupData];
      if (field === 'categoryId') return value !== null;
      if (field === 'photos') return Array.isArray(value) && value.length > 0;
      return value && String(value).trim() !== '';
    });
    return Math.round((completedFields.length / allFields.length) * 100);
  };

  const progress = calculateProgress();

  // Check if current step is complete
  const isStepComplete = (stepId: number) => {
    const step = STEPS.find(s => s.id === stepId);
    if (!step) return false;
    
    return step.fields.every(field => {
      const value = formData[field as keyof BusinessSetupData];
      if (field === 'categoryId') return value !== null;
      if (field === 'photos') return Array.isArray(value) && value.length > 0;
      if (field === 'website' || field === 'instagram') return true; // Optional fields
      return value && String(value).trim() !== '';
    });
  };

  // Save all business data mutation
  const saveBusinessMutation = useMutation({
    mutationFn: async (data: BusinessSetupData) => {
      const token = localStorage.getItem('business_auth_token');
      
      // Save all sections in sequence
      const responses = await Promise.all([
        // Basic info
        apiRequest('/api/business/dashboard/info', {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: data.name,
            description: data.description,
            phone: data.phone,
            email: data.email,
            website: data.website,
            instagram: data.instagram,
            workingHours: data.workingHours
          })
        }),
        
        // Categories
        apiRequest('/api/business/dashboard/categories', {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            categoryId: data.categoryId
          })
        }),
        
        // Location
        apiRequest('/api/business/dashboard/location', {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            address: data.address,
            neighborhood: data.neighborhood,
            city: data.city,
            state: data.state,
            zipCode: data.zipCode
          })
        }),
        
        // Photos
        data.photos.length > 0 ? apiRequest('/api/business/dashboard/photos', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            photos: data.photos
          })
        }) : Promise.resolve({})
      ]);

      return responses;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/business'] });
      queryClient.invalidateQueries({ queryKey: ['/api/business/dashboard/profile-status'] });
      
      toast({
        title: "Perfil salvo com sucesso!",
        description: "Todas as informações do seu negócio foram atualizadas.",
      });
      
      // Redirect to dashboard
      setLocation('/business/dashboard');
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

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFinish = () => {
    if (progress === 100) {
      saveBusinessMutation.mutate(formData);
    } else {
      toast({
        title: "Perfil incompleto",
        description: "Complete todas as informações obrigatórias antes de finalizar.",
        variant: "destructive"
      });
    }
  };

  const updateFormData = (field: keyof BusinessSetupData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const currentStepData = STEPS.find(step => step.id === currentStep);

  if (businessLoading) {
    return (
      <div className="min-h-screen bg-miun-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-miun-orange mx-auto mb-4"></div>
          <p>Carregando informações do negócio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-miun-black text-white">
      {/* Header with Progress */}
      <div className="border-b border-miun-border bg-miun-card">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold">Configurar Meu Negócio</h1>
              <p className="text-miun-text-muted mt-2">
                Complete todas as informações para ativar seu negócio na plataforma
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-miun-orange mb-1">
                {progress}%
              </div>
              <div className="text-sm text-miun-text-muted">
                Completude
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mb-6">
            <Progress value={progress} className="h-3" />
          </div>

          {/* Steps Navigation */}
          <div className="flex justify-between items-center">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isComplete = isStepComplete(step.id);
              const isCurrent = currentStep === step.id;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div 
                    className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-colors ${
                      isComplete 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : isCurrent 
                          ? 'border-miun-orange text-miun-orange' 
                          : 'border-miun-border text-miun-text-muted'
                    }`}
                  >
                    {isComplete ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : (
                      <Icon className="w-6 h-6" />
                    )}
                  </div>
                  
                  {index < STEPS.length - 1 && (
                    <div className={`w-16 h-1 mx-4 rounded ${
                      isComplete ? 'bg-green-500' : 'bg-miun-border'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Card className="bg-miun-card border-miun-border">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                isStepComplete(currentStep) 
                  ? 'bg-green-500' 
                  : 'bg-miun-orange'
              }`}>
                {isStepComplete(currentStep) ? (
                  <CheckCircle className="w-6 h-6 text-white" />
                ) : (
                  currentStepData && <currentStepData.icon className="w-6 h-6 text-white" />
                )}
              </div>
              <div>
                <CardTitle className="text-white text-xl">
                  Etapa {currentStep}: {currentStepData?.title}
                </CardTitle>
                <CardDescription className="text-miun-text-muted">
                  {currentStepData?.description}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Step Content */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="text-white">
                    Nome do Negócio <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => updateFormData('name', e.target.value)}
                    placeholder="Ex: Restaurante Sabor Caseiro"
                    className="bg-miun-black border-miun-border text-white mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description" className="text-white">
                    Descrição do Negócio <span className="text-red-400">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => updateFormData('description', e.target.value)}
                    placeholder="Conte sobre seu negócio, o que vocês oferecem..."
                    className="bg-miun-black border-miun-border text-white mt-1 min-h-[120px]"
                  />
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div>
                <Label className="text-white">
                  Categoria Principal <span className="text-red-400">*</span>
                </Label>
                <Select 
                  value={formData.categoryId?.toString() || ''} 
                  onValueChange={(value) => updateFormData('categoryId', parseInt(value))}
                >
                  <SelectTrigger className="bg-miun-black border-miun-border text-white mt-1">
                    <SelectValue placeholder="Selecione a categoria do seu negócio" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category: any) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="address" className="text-white">
                    Endereço Completo <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => updateFormData('address', e.target.value)}
                    placeholder="Rua, número, complemento"
                    className="bg-miun-black border-miun-border text-white mt-1"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="neighborhood" className="text-white">
                      Bairro <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="neighborhood"
                      value={formData.neighborhood}
                      onChange={(e) => updateFormData('neighborhood', e.target.value)}
                      placeholder="Centro"
                      className="bg-miun-black border-miun-border text-white mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="city" className="text-white">
                      Cidade <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => updateFormData('city', e.target.value)}
                      placeholder="Rio de Janeiro"
                      className="bg-miun-black border-miun-border text-white mt-1"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="state" className="text-white">
                      Estado <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="state"
                      value={formData.state}
                      onChange={(e) => updateFormData('state', e.target.value)}
                      placeholder="RJ"
                      className="bg-miun-black border-miun-border text-white mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="zipCode" className="text-white">
                      CEP <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="zipCode"
                      value={formData.zipCode}
                      onChange={(e) => updateFormData('zipCode', e.target.value)}
                      placeholder="20040-020"
                      className="bg-miun-black border-miun-border text-white mt-1"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="phone" className="text-white">
                    Telefone <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => updateFormData('phone', e.target.value)}
                    placeholder="(21) 99999-9999"
                    className="bg-miun-black border-miun-border text-white mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="email" className="text-white">
                    E-mail <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateFormData('email', e.target.value)}
                    placeholder="contato@meunegocio.com"
                    className="bg-miun-black border-miun-border text-white mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="website" className="text-white">
                    Site (Opcional)
                  </Label>
                  <Input
                    id="website"
                    value={formData.website}
                    onChange={(e) => updateFormData('website', e.target.value)}
                    placeholder="https://www.meunegocio.com"
                    className="bg-miun-black border-miun-border text-white mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="instagram" className="text-white">
                    Instagram (Opcional)
                  </Label>
                  <Input
                    id="instagram"
                    value={formData.instagram}
                    onChange={(e) => updateFormData('instagram', e.target.value)}
                    placeholder="@meunegocio"
                    className="bg-miun-black border-miun-border text-white mt-1"
                  />
                </div>
              </div>
            )}

            {currentStep === 5 && (
              <div>
                <Label htmlFor="workingHours" className="text-white">
                  Horário de Funcionamento <span className="text-red-400">*</span>
                </Label>
                <Textarea
                  id="workingHours"
                  value={formData.workingHours}
                  onChange={(e) => updateFormData('workingHours', e.target.value)}
                  placeholder="Ex: Segunda a Sexta: 8h às 18h&#10;Sábados: 8h às 14h&#10;Domingos: Fechado"
                  className="bg-miun-black border-miun-border text-white mt-1 min-h-[120px]"
                />
              </div>
            )}

            {currentStep === 6 && (
              <div>
                <Label className="text-white">
                  Fotos do Negócio <span className="text-red-400">*</span>
                </Label>
                <div className="mt-4 text-center p-8 border-2 border-dashed border-miun-border rounded-lg">
                  <Upload className="w-12 h-12 text-miun-text-muted mx-auto mb-4" />
                  <p className="text-miun-text-muted mb-2">
                    Adicione pelo menos uma foto do seu negócio
                  </p>
                  <p className="text-sm text-miun-text-muted mb-4">
                    Fotos de boa qualidade atraem mais clientes
                  </p>
                  <Button 
                    variant="outline" 
                    className="border-miun-border text-white hover:bg-miun-border"
                  >
                    Escolher Fotos
                  </Button>
                </div>
                {formData.photos.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-green-400">
                      ✓ {formData.photos.length} foto(s) adicionada(s)
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-6 border-t border-miun-border">
              <Button
                variant="ghost"
                onClick={handlePrevious}
                disabled={currentStep === 1}
                className="text-miun-text-muted hover:text-white"
              >
                Anterior
              </Button>

              <div className="flex gap-3">
                {currentStep < STEPS.length ? (
                  <Button
                    onClick={handleNext}
                    disabled={!isStepComplete(currentStep)}
                    className="bg-miun-orange hover:bg-miun-orange/80 text-white px-6"
                  >
                    Próxima Etapa
                  </Button>
                ) : (
                  <Button
                    onClick={handleFinish}
                    disabled={progress !== 100 || saveBusinessMutation.isPending}
                    className="bg-green-500 hover:bg-green-600 text-white px-6"
                  >
                    {saveBusinessMutation.isPending ? 'Salvando...' : 'Finalizar e Ativar'}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Status Card */}
        {profileStatus && (
          <Card className="bg-miun-card border-miun-border mt-6">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-medium">Status do Negócio</h3>
                  <p className="text-sm text-miun-text-muted">
                    {profileStatus.isActive 
                      ? 'Seu negócio está ativo e visível na plataforma' 
                      : 'Complete o perfil para ativar seu negócio'
                    }
                  </p>
                </div>
                <Badge variant={profileStatus.isActive ? 'default' : 'secondary'}>
                  {profileStatus.isActive ? 'Ativo' : 'Inativo'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}