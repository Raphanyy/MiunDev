import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { z } from 'zod';
import { User, Calendar, MapPin, Phone, Users, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

// Schema de completar perfil
const profileCompletionSchema = z.object({
  phone: z.string().min(10, "Telefone deve ter pelo menos 10 dígitos"),
  dateOfBirth: z.string().min(1, "Data de nascimento é obrigatória"),
  city: z.string().min(1, "Cidade é obrigatória"),
  state: z.string().min(1, "Estado é obrigatório"),
  interests: z.array(z.string()).min(3, "Selecione pelo menos 3 interesses"),
  bio: z.string().max(500, "Bio deve ter no máximo 500 caracteres").optional(),
});

type ProfileCompletionForm = z.infer<typeof profileCompletionSchema>;

const availableInterests = [
  'Restaurantes', 'Cafés', 'Bares', 'Academia', 'Parques', 'Cinemas',
  'Compras', 'Supermercados', 'Farmácias', 'Salões de Beleza', 'Hotéis',
  'Eventos', 'Esportes', 'Arte & Cultura', 'Vida Noturna', 'Família',
  'Pets', 'Tecnologia', 'Natureza', 'Música', 'Culinária', 'Viagens'
];

const brazilianStates = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export default function CompleteProfile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Smooth scroll effect when component mounts
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  const form = useForm<ProfileCompletionForm>({
    resolver: zodResolver(profileCompletionSchema),
    defaultValues: {
      phone: "",
      dateOfBirth: "",
      city: "",
      state: "",
      interests: [],
      bio: "",
    },
  });

  const completeMutation = useMutation({
    mutationFn: async (data: ProfileCompletionForm) => {
      const token = localStorage.getItem('token');
      return await apiRequest('/api/auth/complete-profile', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Perfil completado!",
        description: "Bem-vindo ao Miun! Agora você pode explorar todos os recursos da plataforma.",
      });
      
      // Invalidar cache do usuário para atualizar dados
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      
      // Redirecionar para a home
      setLocation('/');
    },
    onError: (error) => {
      toast({
        title: "Erro ao completar perfil",
        description: error.message || "Erro interno do servidor",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileCompletionForm) => {
    completeMutation.mutate(data);
  };

  const handleInterestToggle = (interest: string) => {
    const currentInterests = form.getValues("interests");
    const newInterests = currentInterests.includes(interest)
      ? currentInterests.filter(i => i !== interest)
      : [...currentInterests, interest];
    
    form.setValue("interests", newInterests);
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-orange-500/5 rounded-full blur-2xl"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="mb-4">
              <span className="text-3xl font-bold gradient-text">Miun</span>
            </div>
            <p className="text-miun-text-secondary">
              Complete seu perfil para personalizar sua experiência
            </p>
          </div>

          <Card className="bg-miun-card/30 backdrop-blur-xl border-miun-border/20">
            <CardHeader className="text-center">
              <CardTitle className="text-white text-xl">
                Configurar Perfil
              </CardTitle>
              <CardDescription className="text-miun-text-secondary">
                Essas informações nos ajudam a personalizar suas recomendações
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Informações pessoais */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Telefone</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-miun-text-secondary" />
                              <Input
                                {...field}
                                placeholder="(11) 99999-9999"
                                className="pl-10"
                                style={{
                                  color: '#ffffff',
                                  backgroundColor: 'rgba(40, 40, 40, 0.9)',
                                  borderColor: 'rgba(100, 100, 100, 0.4)',
                                  caretColor: '#ffffff'
                                }}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dateOfBirth"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Data de Nascimento</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-miun-text-secondary" />
                              <Input
                                {...field}
                                type="date"
                                className="pl-10"
                                style={{
                                  color: '#ffffff',
                                  backgroundColor: 'rgba(40, 40, 40, 0.9)',
                                  borderColor: 'rgba(100, 100, 100, 0.4)',
                                  caretColor: '#ffffff'
                                }}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Localização */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel className="text-white">Cidade</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-miun-text-secondary" />
                              <Input
                                {...field}
                                placeholder="São Paulo"
                                className="pl-10"
                                style={{
                                  color: '#ffffff',
                                  backgroundColor: 'rgba(40, 40, 40, 0.9)',
                                  borderColor: 'rgba(100, 100, 100, 0.4)',
                                  caretColor: '#ffffff'
                                }}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Estado</FormLabel>
                          <FormControl>
                            <select
                              {...field}
                              className="w-full h-10 px-3 py-2 rounded-md border text-white"
                              style={{
                                color: '#ffffff',
                                backgroundColor: 'rgba(40, 40, 40, 0.9)',
                                borderColor: 'rgba(100, 100, 100, 0.4)',
                              }}
                            >
                              <option value="" className="bg-gray-800">Selecione</option>
                              {brazilianStates.map(state => (
                                <option key={state} value={state} className="bg-gray-800">
                                  {state}
                                </option>
                              ))}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Interesses */}
                  <FormField
                    control={form.control}
                    name="interests"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          Interesses (selecione pelo menos 3)
                        </FormLabel>
                        <FormControl>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {availableInterests.map((interest) => (
                              <div
                                key={interest}
                                className="flex items-center space-x-2"
                              >
                                <Checkbox
                                  id={interest}
                                  checked={field.value.includes(interest)}
                                  onCheckedChange={() => handleInterestToggle(interest)}
                                  className="border-miun-border/40 data-[state=checked]:bg-orange-500 data-[state=checked]:border-orange-500"
                                />
                                <label
                                  htmlFor={interest}
                                  className="text-sm text-miun-text-secondary cursor-pointer"
                                >
                                  {interest}
                                </label>
                              </div>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Bio opcional */}
                  <FormField
                    control={form.control}
                    name="bio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          Bio (opcional)
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Conte um pouco sobre você e seus interesses..."
                            className="resize-none"
                            style={{
                              color: '#ffffff',
                              backgroundColor: 'rgba(40, 40, 40, 0.9)',
                              borderColor: 'rgba(100, 100, 100, 0.4)',
                              caretColor: '#ffffff'
                            }}
                            rows={3}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-medium"
                    disabled={completeMutation.isPending}
                  >
                    {completeMutation.isPending ? "Salvando..." : "Completar Perfil"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}