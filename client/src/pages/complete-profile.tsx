import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { User, Phone, Calendar, MapPin, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

const profileSchema = z.object({
  phone: z.string().min(1, "Telefone é obrigatório"),
  dateOfBirth: z.string().min(1, "Data de nascimento é obrigatória"),
  city: z.string().min(1, "Cidade é obrigatória"),
  state: z.string().min(1, "Estado é obrigatório"),
  interests: z.array(z.string()).min(3, "Selecione pelo menos 3 interesses"),
  bio: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

const availableInterests = [
  "Restaurantes", "Cafés", "Bares", "Academia", "Spa", "Salão de Beleza",
  "Cinema", "Teatro", "Museus", "Parques", "Hotéis", "Pousadas",
  "Shopping", "Farmácia", "Supermercado", "Consultório Médico",
  "Clínicas", "Dentista", "Veterinário", "Oficina", "Lava Jato",
  "Educação", "Universidade", "Escolas", "Cursos"
];

const brazilianStates = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO"
];

export default function CompleteProfile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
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
    mutationFn: async (data: ProfileForm) => {
      const response = await apiRequest('PUT', '/api/auth/complete-profile', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Perfil completado!",
        description: "Agora você pode explorar todos os recursos do Miun",
      });
      setLocation('/');
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao completar perfil",
        description: error.message || "Erro interno do servidor",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileForm) => {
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
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900 relative overflow-hidden">
      {/* Advanced Background Effects */}
      <div className="absolute inset-0">
        {/* Animated Gradient Orbs */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-gradient-to-l from-pink-500/15 to-purple-500/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-full blur-2xl animate-pulse delay-500"></div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="w-full h-full" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }}></div>
        </div>

        {/* Subtle Floating Particles */}
        <div className="absolute top-20 left-1/4 w-2 h-2 bg-orange-400/30 rounded-full animate-ping delay-300"></div>
        <div className="absolute bottom-40 left-1/3 w-1 h-1 bg-pink-400/40 rounded-full animate-ping delay-700"></div>
        <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-blue-400/30 rounded-full animate-ping delay-1000"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          {/* Premium Header */}
          <div className="text-center mb-12">
            <div className="mb-6 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 blur-2xl opacity-20 rounded-full w-32 h-16 mx-auto"></div>
              <span className="relative text-5xl font-black bg-gradient-to-r from-orange-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                Miun
              </span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              Personalize Sua Experiência
            </h1>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
              Vamos criar o seu perfil único para descobrir os melhores lugares da sua cidade
            </p>
          </div>

          {/* Premium Card with Glass Effect */}
          <div className="relative">
            {/* Card Glow Effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-orange-500/20 via-pink-500/20 to-purple-500/20 rounded-3xl blur-lg"></div>
            
            <Card className="relative bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl">
              <CardHeader className="text-center pb-8 pt-12">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-orange-500 to-pink-500 rounded-2xl flex items-center justify-center">
                  <User className="w-10 h-10 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-white mb-2">
                  Configuração do Perfil
                </CardTitle>
                <CardDescription className="text-gray-400 text-lg">
                  Suas preferências tornam cada recomendação mais especial
                </CardDescription>
              </CardHeader>

              <CardContent className="px-12 pb-12">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
                    
                    {/* Section 1: Informações Pessoais */}
                    <div className="space-y-6">
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg flex items-center justify-center">
                          <span className="text-white font-bold text-sm">1</span>
                        </div>
                        <h3 className="text-xl font-semibold text-white">Informações Básicas</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-white font-medium flex items-center space-x-2">
                                <Phone className="w-4 h-4 text-orange-400" />
                                <span>Telefone</span>
                              </FormLabel>
                              <FormControl>
                                <div className="relative group">
                                  <Input
                                    {...field}
                                    placeholder="(11) 99999-9999"
                                    className="h-14 px-4 bg-white/5 border-white/20 rounded-xl text-white placeholder:text-gray-400 focus:border-orange-500 focus:ring-orange-500/20 transition-all duration-300 group-hover:bg-white/10"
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
                              <FormLabel className="text-white font-medium flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-pink-400" />
                                <span>Data de Nascimento</span>
                              </FormLabel>
                              <FormControl>
                                <div className="relative group">
                                  <Input
                                    {...field}
                                    type="date"
                                    className="h-14 px-4 bg-white/5 border-white/20 rounded-xl text-white focus:border-pink-500 focus:ring-pink-500/20 transition-all duration-300 group-hover:bg-white/10"
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Section 2: Localização */}
                    <div className="space-y-6">
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg flex items-center justify-center">
                          <span className="text-white font-bold text-sm">2</span>
                        </div>
                        <h3 className="text-xl font-semibold text-white">Onde Você Está</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField
                          control={form.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel className="text-white font-medium flex items-center space-x-2">
                                <MapPin className="w-4 h-4 text-purple-400" />
                                <span>Cidade</span>
                              </FormLabel>
                              <FormControl>
                                <div className="relative group">
                                  <Input
                                    {...field}
                                    placeholder="São Paulo"
                                    className="h-14 px-4 bg-white/5 border-white/20 rounded-xl text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-purple-500/20 transition-all duration-300 group-hover:bg-white/10"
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
                              <FormLabel className="text-white font-medium">Estado</FormLabel>
                              <FormControl>
                                <select
                                  {...field}
                                  className="w-full h-14 px-4 bg-white/5 border border-white/20 rounded-xl text-white focus:border-purple-500 focus:ring-purple-500/20 transition-all duration-300 hover:bg-white/10"
                                >
                                  <option value="" className="bg-gray-900">Selecione</option>
                                  {brazilianStates.map(state => (
                                    <option key={state} value={state} className="bg-gray-900">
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
                    </div>

                    {/* Section 3: Interesses */}
                    <div className="space-y-6">
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                          <span className="text-white font-bold text-sm">3</span>
                        </div>
                        <h3 className="text-xl font-semibold text-white">Seus Interesses</h3>
                        <span className="text-sm text-gray-400">(mínimo 3)</span>
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="interests"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                {availableInterests.map((interest) => {
                                  const isSelected = field.value.includes(interest);
                                  return (
                                    <div
                                      key={interest}
                                      onClick={() => handleInterestToggle(interest)}
                                      className={`
                                        relative cursor-pointer p-4 rounded-xl border-2 transition-all duration-300 group
                                        ${isSelected 
                                          ? 'border-orange-500 bg-gradient-to-r from-orange-500/10 to-pink-500/10' 
                                          : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10'
                                        }
                                      `}
                                    >
                                      <div className="flex items-center space-x-3">
                                        <div className={`
                                          w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300
                                          ${isSelected 
                                            ? 'border-orange-500 bg-orange-500' 
                                            : 'border-white/40 group-hover:border-white/60'
                                          }
                                        `}>
                                          {isSelected && (
                                            <div className="w-2 h-2 bg-white rounded-full"></div>
                                          )}
                                        </div>
                                        <span className={`
                                          text-sm font-medium transition-colors duration-300
                                          ${isSelected ? 'text-white' : 'text-gray-300 group-hover:text-white'}
                                        `}>
                                          {interest}
                                        </span>
                                      </div>
                                      
                                      {isSelected && (
                                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-orange-500/5 to-pink-500/5 pointer-events-none"></div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Section 4: Bio */}
                    <div className="space-y-6">
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
                          <span className="text-white font-bold text-sm">4</span>
                        </div>
                        <h3 className="text-xl font-semibold text-white">Sobre Você</h3>
                        <span className="text-sm text-gray-400">(opcional)</span>
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="bio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white font-medium flex items-center space-x-2">
                              <FileText className="w-4 h-4 text-emerald-400" />
                              <span>Conte um pouco sobre você</span>
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                {...field}
                                placeholder="Conte sobre seus hobbies, o que gosta de fazer, lugares favoritos..."
                                className="min-h-[120px] p-4 bg-white/5 border-white/20 rounded-xl text-white placeholder:text-gray-400 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all duration-300 hover:bg-white/10 resize-none"
                                rows={4}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Premium Submit Button */}
                    <div className="pt-8">
                      <Button
                        type="submit"
                        disabled={completeMutation.isPending}
                        className="relative w-full h-16 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 hover:from-orange-600 hover:via-pink-600 hover:to-purple-600 text-white font-semibold text-lg rounded-2xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none group overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                        <span className="relative z-10 flex items-center justify-center space-x-3">
                          {completeMutation.isPending ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              <span>Salvando Perfil...</span>
                            </>
                          ) : (
                            <>
                              <span>Finalizar Configuração</span>
                              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                                <span className="text-xs">✓</span>
                              </div>
                            </>
                          )}
                        </span>
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}