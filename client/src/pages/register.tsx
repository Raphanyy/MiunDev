import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Eye, EyeOff, ArrowLeft, User, Mail, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { registerSchema, type RegisterData } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';

export default function Register() {
  const [, setLocation] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  // Check if user is already logged in and redirect to app
  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          const response = await fetch('/api/profile', {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
          
          if (response.ok) {
            // User is authenticated, redirect to app
            setLocation('/app');
          }
        } catch (error) {
          // Token is invalid, remove it
          localStorage.removeItem('auth_token');
          localStorage.removeItem('currentUser');
        }
      }
    };

    checkAuthAndRedirect();
  }, [setLocation]);

  const form = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterData) => {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao criar conta');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Conta criada com sucesso!',
        description: 'Agora você pode fazer login na sua conta.',
      });
      
      // Redirect to login
      setLocation('/login');
    },
    onError: (error: any) => {
      toast({
        title: 'Erro ao criar conta',
        description: error.message || 'Verifique os dados e tente novamente.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: RegisterData) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-miun-black via-miun-dark to-miun-black flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <Button
            variant="ghost"
            onClick={() => setLocation('/')}
            className="mb-4 text-miun-text-secondary hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          
          <h1 className="text-3xl font-bold gradient-text mb-2">Miun</h1>
          <p className="text-miun-text-secondary">Crie sua conta gratuita</p>
        </div>

        {/* Register Form */}
        <Card className="bg-miun-card/50 backdrop-blur-sm border-miun-border/20">
          <CardHeader>
            <CardTitle className="text-white">Criar Conta</CardTitle>
            <CardDescription className="text-miun-text-secondary">
              Preencha os dados abaixo para criar sua conta
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Nome de usuário</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-miun-text-secondary" />
                          <Input
                            type="text"
                            placeholder="nome_usuario"
                            className="bg-miun-card/50 border-miun-border/20 text-white placeholder-miun-text-secondary focus:border-orange-500/50 pl-10"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">E-mail</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-miun-text-secondary" />
                          <Input
                            type="email"
                            placeholder="seu@email.com"
                            className="bg-miun-card/50 border-miun-border/20 text-white placeholder-miun-text-secondary focus:border-orange-500/50 pl-10"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Senha</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-miun-text-secondary" />
                          <Input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Mínimo 6 caracteres"
                            className="bg-miun-card/50 border-miun-border/20 text-white placeholder-miun-text-secondary focus:border-orange-500/50 pl-10 pr-10"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 text-miun-text-secondary hover:text-white"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white hover:from-orange-600 hover:to-pink-600 transition-all duration-200"
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? 'Criando conta...' : 'Criar conta'}
                </Button>
              </form>
            </Form>

            <div className="mt-6 text-center">
              <p className="text-miun-text-secondary text-sm">
                Já tem uma conta?{' '}
                <button
                  onClick={() => setLocation('/login')}
                  className="text-orange-500 hover:text-orange-400 font-medium transition-colors"
                >
                  Fazer login
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}