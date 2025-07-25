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
import { businessRegisterSchema, type BusinessRegisterData } from '@shared/schema';

export default function BusinessRegister() {
  const [, setLocation] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const form = useForm<BusinessRegisterData>({
    resolver: zodResolver(businessRegisterSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      businessName: '',
      ownerName: '',
      phone: '',
      cnpj: '',
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: BusinessRegisterData) => {
      const response = await apiRequest('POST', '/api/business/auth/register', data);
      return response.json();
    },
    onSuccess: (data: any) => {
      // Store the token
      localStorage.setItem('businessToken', data.token);
      toast({
        title: 'Conta criada com sucesso!',
        description: 'Bem-vindo ao painel de negócios Miun.',
      });
      setLocation('/business/dashboard');
    },
    onError: (error: any) => {
      toast({
        title: 'Erro no cadastro',
        description: error.message || 'Erro ao criar conta.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: BusinessRegisterData) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-miun-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => setLocation('/business-login')}
          className="text-miun-text-secondary hover:text-white"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar ao Login
        </Button>

        <Card className="bg-miun-card border-miun-border">
          <CardHeader className="space-y-1 text-center">
            <div className="flex items-center justify-center mb-4">
              <Building className="h-8 w-8 text-miun-orange" />
            </div>
            <CardTitle className="text-2xl text-white">Cadastre seu Negócio</CardTitle>
            <CardDescription className="text-miun-text-secondary">
              Crie sua conta empresarial e comece a atrair mais clientes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Nome do Negócio</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Digite o nome do seu negócio"
                          className="bg-miun-dark border-miun-border text-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Nome de Usuário</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="ex: meurestaurante123"
                          className="bg-miun-dark border-miun-border text-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="ownerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Nome do Proprietário</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Digite seu nome completo"
                          className="bg-miun-dark border-miun-border text-white"
                          {...field}
                        />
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
                        <Input
                          type="email"
                          placeholder="Digite seu e-mail"
                          className="bg-miun-dark border-miun-border text-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Telefone</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="(11) 99999-9999"
                          className="bg-miun-dark border-miun-border text-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cnpj"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">CNPJ (opcional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="00.000.000/0001-00"
                          className="bg-miun-dark border-miun-border text-white"
                          {...field}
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
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Digite sua senha"
                            className="bg-miun-dark border-miun-border text-white pr-10"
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
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? 'Criando conta...' : 'Criar conta'}
                </Button>
              </form>
            </Form>

            <div className="mt-6 text-center">
              <p className="text-miun-text-secondary text-sm">
                Já tem uma conta?{' '}
                <Button
                  variant="link"
                  onClick={() => setLocation('/business-login')}
                  className="text-miun-orange hover:text-miun-pink p-0 h-auto"
                >
                  Fazer login
                </Button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}