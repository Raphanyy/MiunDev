import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { z } from 'zod';
import { Eye, EyeOff, User, Mail, Lock, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';

// Schema de registro
const registerSchema = z.object({
  firstName: z.string().min(1, "Nome é obrigatório"),
  lastName: z.string().min(1, "Sobrenome é obrigatório"),
  email: z.string().email("E-mail inválido"),
  password: z.string()
    .min(8, "A senha deve ter pelo menos 8 caracteres")
    .regex(/[A-Z]/, "A senha deve conter pelo menos 1 letra maiúscula")
    .regex(/\d/, "A senha deve conter pelo menos 1 número")
    .regex(/[!@#$%^&*(),.?":{}|<>]/, "A senha deve conter pelo menos 1 caractere especial"),
  confirmPassword: z.string().min(1, "Confirmação de senha é obrigatória"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "As senhas não coincidem",
  path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Smooth scroll effect when component mounts
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterForm) => {
      const response = await apiRequest('POST', '/api/auth/register', data);
      return await response.json();
    },
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      
      // Invalidar cache do usuário para forçar refetch
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      
      toast({
        title: "Conta criada com sucesso!",
        description: `Bem-vindo(a) ao Miun, ${data.user.firstName}!`,
      });
      
      console.log('Registration success - profileCompleted:', data.user.profileCompleted);
      
      // Redirecionar para completar perfil se necessário
      if (!data.user.profileCompleted) {
        console.log('Redirecting to complete profile');
        setLocation('/complete-profile');
      } else {
        console.log('Redirecting to home');
        setLocation('/');
      }
    },
    onError: (error: any) => {
      if (error.errors) {
        error.errors.forEach((err: any) => {
          if (err.field === 'email') {
            registerForm.setError('email', { message: err.message });
          } else if (err.field === 'password') {
            registerForm.setError('password', { message: err.message });
          }
        });
      } else {
        toast({
          title: "Erro no cadastro",
          description: error.message || "Erro interno do servidor",
          variant: "destructive",
        });
      }
    },
  });

  const onRegisterSubmit = (data: RegisterForm) => {
    registerMutation.mutate(data);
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
        <div className="w-full max-w-md">
          {/* Back button */}
          <Button
            variant="ghost"
            className="mb-6 text-miun-text-secondary hover:text-white"
            onClick={() => setLocation('/')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>

          {/* Logo */}
          <div className="text-center mb-8">
            <div className="mb-4">
              <span className="text-3xl font-bold gradient-text">Miun</span>
            </div>
            <p className="text-miun-text-secondary">
              Crie sua conta gratuita
            </p>
          </div>

          <Card className="bg-miun-card/30 backdrop-blur-xl border-miun-border/20">
            <CardHeader className="text-center">
              <CardTitle className="text-white text-xl">
                Criar Conta
              </CardTitle>
              <CardDescription className="text-miun-text-secondary">
                Junte-se à nossa comunidade de descobridores locais
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <Form {...registerForm}>
                <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={registerForm.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Nome</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-miun-text-secondary" />
                              <Input
                                {...field}
                                placeholder="Nome"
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
                      control={registerForm.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Sobrenome</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Sobrenome"
                              style={{
                                color: '#ffffff',
                                backgroundColor: 'rgba(40, 40, 40, 0.9)',
                                borderColor: 'rgba(100, 100, 100, 0.4)',
                                caretColor: '#ffffff'
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={registerForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white">E-mail</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-miun-text-secondary" />
                            <Input
                              {...field}
                              type="email"
                              placeholder="seu@email.com"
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
                    control={registerForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white">Senha</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-miun-text-secondary" />
                            <Input
                              {...field}
                              type={showPassword ? "text" : "password"}
                              placeholder="Mínimo 8 caracteres"
                              className="pl-10 pr-10"
                              style={{
                                color: '#ffffff',
                                backgroundColor: 'rgba(40, 40, 40, 0.9)',
                                borderColor: 'rgba(100, 100, 100, 0.4)',
                                caretColor: '#ffffff'
                              }}
                            />
                            <button
                              type="button"
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-miun-text-secondary hover:text-white"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                        <p className="text-xs text-miun-text-secondary mt-1">
                          Deve conter: 8+ caracteres, 1 maiúscula, 1 número, 1 especial
                        </p>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={registerForm.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white">Confirmar Senha</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-miun-text-secondary" />
                            <Input
                              {...field}
                              type={showConfirmPassword ? "text" : "password"}
                              placeholder="Confirme sua senha"
                              className="pl-10 pr-10"
                              style={{
                                color: '#ffffff',
                                backgroundColor: 'rgba(40, 40, 40, 0.9)',
                                borderColor: 'rgba(100, 100, 100, 0.4)',
                                caretColor: '#ffffff'
                              }}
                            />
                            <button
                              type="button"
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-miun-text-secondary hover:text-white"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-medium"
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending ? "Criando conta..." : "Criar Conta"}
                  </Button>
                </form>
              </Form>

              {/* Link para login */}
              <div className="text-center pt-4 border-t border-miun-border/20">
                <p className="text-miun-text-secondary text-sm">
                  Já tem uma conta?
                  <button
                    className="ml-2 text-orange-500 hover:text-orange-400 font-medium"
                    onClick={() => setLocation('/auth')}
                  >
                    Fazer login
                  </button>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}