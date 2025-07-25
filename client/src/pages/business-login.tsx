import { useState } from 'react';
import { useLocation } from 'wouter';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Building, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { businessLoginSchema, type BusinessLoginData } from '@shared/schema';

export default function BusinessLogin() {
  const [, setLocation] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const form = useForm<BusinessLoginData>({
    resolver: zodResolver(businessLoginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: BusinessLoginData) => {
      const response = await apiRequest('POST', '/api/business/auth/login', data);
      return response.json();
    },
    onSuccess: (result) => {
      // Armazenar o token JWT no localStorage
      if (result.token) {
        localStorage.setItem('businessAuthToken', result.token);
        console.log('Token armazenado:', result.token);
      }
      
      toast({
        title: 'Login realizado!',
        description: 'Bem-vindo ao painel de negócios Miun.',
      });
      setLocation('/business/dashboard');
    },
    onError: (error: any) => {
      toast({
        title: 'Erro no login',
        description: error.message || 'Credenciais inválidas.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: BusinessLoginData) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => setLocation('/business-signup')}
          className="mb-6 text-white hover:bg-white/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <Card className="bg-miun-card border-miun-border">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-full premium-gradient flex items-center justify-center">
                <Building className="w-6 h-6 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl text-white">Painel de Negócios</CardTitle>
            <CardDescription className="text-miun-text-secondary">
              Acesse sua conta empresarial Miun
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
                      <FormLabel className="text-white">Nome de Usuário</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="text"
                          placeholder="ex: meurestaurante123"
                          className="!bg-black !text-white border-miun-border focus:border-miun-orange"
                        />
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
                          <Input
                            {...field}
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Sua senha"
                            className="!bg-black !text-white border-miun-border focus:border-miun-orange pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 text-miun-text-secondary hover:text-white"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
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
                  className="w-full premium-gradient text-white hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-200"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>
            </Form>

            <div className="mt-6 text-center">
              <p className="text-miun-text-secondary text-sm">
                Não tem uma conta?{' '}
                <Button
                  variant="link"
                  onClick={() => setLocation('/business-register')}
                  className="text-miun-orange hover:text-miun-pink p-0 h-auto"
                >
                  Cadastre seu negócio
                </Button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}