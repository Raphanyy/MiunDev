import { useState } from 'react';
import { useLocation } from 'wouter';
import { 
  ArrowRight, 
  Check, 
  Star, 
  MapPin, 
  TrendingUp, 
  Users, 
  ShoppingBag,
  Calendar,
  BarChart3,
  Megaphone,
  Shield,
  Zap,
  Award,
  Target,
  Globe,
  Phone,
  Mail,
  Building,
  Camera,
  FileText,
  Search,
  MessageCircle,
  Sparkles,
  Crown,
  Link,
  Calendar as CalendarIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function BusinessSignup() {
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    category: '',
    address: '',
    description: ''
  });

  const businessBenefits = [
    {
      icon: Target,
      title: 'Aumente sua Visibilidade',
      description: 'Seja encontrado por milhares de usuários que procuram exatamente o que você oferece.'
    },
    {
      icon: Users,
      title: 'Conecte-se com Clientes',
      description: 'Estabeleça relacionamentos duradouros com sua clientela através de avaliações e feedback.'
    },
    {
      icon: BarChart3,
      title: 'Analytics Detalhados',
      description: 'Monitore o desempenho do seu negócio com relatórios completos e insights valiosos.'
    },
    {
      icon: Megaphone,
      title: 'Marketing Integrado',
      description: 'Promova seus produtos e serviços com ferramentas de marketing já integradas na plataforma.'
    },
    {
      icon: Calendar,
      title: 'Gestão de Horários',
      description: 'Configure horários de funcionamento e disponibilidade para melhor atender seus clientes.'
    },
    {
      icon: Shield,
      title: 'Perfil Verificado',
      description: 'Ganhe credibilidade com o selo de verificação que comprova a autenticidade do seu negócio.'
    }
  ];

  const businessStats = [
    { number: '40%', label: 'Aumento médio nas vendas' },
    { number: '2.5x', label: 'Mais clientes descobertos' },
    { number: '95%', label: 'Satisfação dos parceiros' },
    { number: '24/7', label: 'Suporte especializado' }
  ];

  const plans = [
    {
      name: 'Básico',
      price: 'R$ 29,90',
      period: '/mês',
      description: 'Quero estar presente, mas gastar pouco',
      icon: Building,
      color: 'from-blue-500 to-blue-600',
      features: [
        { icon: Camera, text: '1 foto do negócio' },
        { icon: FileText, text: 'Descrição básica' },
        { icon: Search, text: 'Aparece nas buscas gerais' },
        { icon: Star, text: 'Avaliações de clientes' },
        { icon: MapPin, text: 'Endereço e horários' }
      ],
      cta: 'Começar Básico',
      popular: false
    },
    {
      name: 'Profissional',
      price: 'R$ 79,90',
      period: '/mês',
      description: 'Quero visibilidade e gerar mais visitas',
      icon: TrendingUp,
      color: 'from-orange-500 to-pink-500',
      features: [
        { icon: Camera, text: 'Até 3 fotos' },
        { icon: FileText, text: 'Descrição completa' },
        { icon: MessageCircle, text: 'Botão de contato direto' },
        { icon: Target, text: 'Destaque nas categorias' },
        { icon: Megaphone, text: 'Anúncios de promoções' }
      ],
      cta: 'Escolher Profissional',
      popular: true
    },
    {
      name: 'Premium',
      price: 'R$ 149,90',
      period: '/mês',
      description: 'Quero ser a referência número 1',
      icon: Crown,
      color: 'from-purple-500 to-indigo-600',
      features: [
        { icon: Camera, text: '5 fotos do negócio' },
        { icon: FileText, text: 'Descrição completa' },
        { icon: Sparkles, text: 'Destaque fixo em "Melhores Experiências"' },
        { icon: Award, text: 'Selo Exclusivo Miun' },
        { icon: CalendarIcon, text: 'Contato direto, agendamento e reservas' },
        { icon: Link, text: 'Links personalizados' },
        { icon: Megaphone, text: 'Campanhas de promoção' }
      ],
      cta: 'Escolher Premium',
      popular: false
    }
  ];

  const categories = [
    'Restaurantes',
    'Lazer e Entretenimento',
    'Saúde e Bem-estar',
    'Hospedagem',
    'Serviços',
    'Comércio',
    'Educação',
    'Beleza',
    'Tecnologia',
    'Outros'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aqui seria implementada a lógica de cadastro
    console.log('Dados do negócio:', formData);
    // Redirecionar para página de sucesso ou dashboard
    setLocation('/app');
  };

  return (
    <div className="min-h-screen bg-miun-black text-white">
      {/* Header */}
      <header className="bg-miun-dark/80 backdrop-blur-xl border-b border-miun-border/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <button onClick={() => setLocation('/')} className="relative">
                <h1 className="text-3xl font-bold text-white tracking-tight">Miun</h1>
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
              </button>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <Button 
                variant="ghost" 
                onClick={() => setLocation('/app')}
                className="text-miun-text-secondary hover:text-white transition-all duration-200 hover:scale-105"
              >
                Já tenho conta
              </Button>
              <Button 
                onClick={() => setLocation('/')}
                variant="outline"
                className="border-miun-border/50 text-white hover:bg-miun-card/50 backdrop-blur-sm transition-all duration-200 hover:scale-105"
              >
                Para Usuários
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-miun-black via-miun-dark to-miun-black"></div>
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-orange-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-pink-500/5 rounded-full blur-3xl animate-pulse"></div>
        
        <div className="relative max-w-6xl mx-auto text-center">
          <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50">
            <Building className="w-4 h-4 text-orange-500" />
            <span className="text-miun-text-secondary text-sm">Para Negócios</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 tracking-tight">
            Faça seu negócio ser <span className="gradient-text">descoberto</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-miun-text-secondary mb-16 max-w-4xl mx-auto leading-relaxed">
            Conecte-se com milhares de clientes em potencial e faça seu negócio crescer com a plataforma líder em descoberta local.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-20">
            <Button 
              size="lg"
              onClick={() => document.getElementById('cadastro')?.scrollIntoView({ behavior: 'smooth' })}
              className="premium-gradient text-white hover:shadow-xl hover:shadow-orange-500/25 text-lg px-10 py-6 transition-all duration-300 hover:scale-105"
            >
              <Zap className="mr-2 w-5 h-5" />
              Cadastrar Negócio
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={() => document.getElementById('planos')?.scrollIntoView({ behavior: 'smooth' })}
              className="border-miun-border/50 text-white hover:bg-miun-card/50 backdrop-blur-sm text-lg px-10 py-6 transition-all duration-300 hover:scale-105"
            >
              <Globe className="mr-2 w-5 h-5" />
              Ver Planos
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {businessStats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="premium-card p-6 transition-all duration-300 hover:scale-105">
                  <div className="text-4xl md:text-5xl font-bold gradient-text mb-3 group-hover:scale-110 transition-transform duration-300">
                    {stat.number}
                  </div>
                  <p className="text-miun-text-secondary text-sm font-medium">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-miun-black to-miun-dark">
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50 mb-6">
              <Award className="w-4 h-4 text-orange-500" />
              <span className="text-miun-text-secondary text-sm">Vantagens Exclusivas</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight">
              Por que escolher a <span className="gradient-text">Miun</span>?
            </h2>
            <p className="text-xl md:text-2xl text-miun-text-secondary max-w-4xl mx-auto leading-relaxed">
              Oferecemos todas as ferramentas necessárias para fazer seu negócio crescer e se destacar no mercado local.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {businessBenefits.map((benefit, index) => (
              <Card key={index} className="premium-feature-card group">
                <CardHeader className="relative">
                  <div className="w-16 h-16 rounded-2xl premium-gradient flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <benefit.icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl text-white mb-3 group-hover:gradient-text transition-all duration-300">{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-miun-text-secondary text-lg leading-relaxed">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Plans Section */}
      <section id="planos" className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-miun-black via-miun-dark/50 to-miun-black overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50 mb-8">
              <Crown className="w-4 h-4 text-orange-500" />
              <span className="text-miun-text-secondary text-sm">Planos Premium</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight">
              Escolha seu <span className="gradient-text">plano</span>
            </h2>
            <p className="text-xl md:text-2xl text-miun-text-secondary max-w-4xl mx-auto leading-relaxed">
              Planos flexíveis que se adaptam ao tamanho e necessidades do seu negócio.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {plans.map((plan, index) => (
              <div key={index} className={`relative transform transition-all duration-500 ${plan.popular ? 'lg:scale-110 lg:z-10' : ''}`} style={{ animationDelay: `${index * 0.2}s` }}>
                {/* Glow Effect for Popular Plan */}
                {plan.popular && (
                  <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-3xl blur-2xl animate-pulse"></div>
                )}
                
                <Card className={`premium-feature-card relative h-full group ${plan.popular ? 'ring-2 ring-orange-500/50 shadow-2xl shadow-orange-500/20' : ''}`}>
                  {plan.popular && (
                    <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 z-10">
                      <div className="premium-gradient px-8 py-3 rounded-full text-white font-medium shadow-xl animate-bounce">
                        <Star className="w-5 h-5 mr-2 inline fill-current" />
                        Mais Popular
                      </div>
                    </div>
                  )}
                  
                  <CardHeader className="text-center pb-8 pt-8">
                    <div className="flex justify-center mb-6">
                      <div className={`w-20 h-20 rounded-3xl bg-gradient-to-r ${plan.color} flex items-center justify-center shadow-2xl transform hover:scale-110 transition-all duration-300 hover:rotate-3`}>
                        <plan.icon className="w-10 h-10 text-white" />
                      </div>
                    </div>
                    
                    <CardTitle className="text-3xl text-white mb-4 font-bold group-hover:gradient-text transition-all duration-300">{plan.name}</CardTitle>
                    
                    <div className="flex items-baseline justify-center mb-6">
                      <span className="text-5xl font-bold gradient-text group-hover:scale-110 transition-transform duration-300">{plan.price}</span>
                      <span className="text-miun-text-secondary ml-2 text-lg">{plan.period}</span>
                    </div>
                    
                    <div className="bg-miun-card/30 backdrop-blur-sm rounded-2xl p-4 mx-2 border border-miun-border/30 group-hover:border-orange-500/30 transition-all duration-300">
                      <p className="text-miun-text-secondary italic text-lg leading-relaxed group-hover:text-white transition-colors duration-300">
                        "{plan.description}"
                      </p>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-6 pb-8">
                    <div className="space-y-4">
                      {plan.features.map((feature, featureIndex) => (
                        <div key={featureIndex} className="flex items-start gap-4 group/feature p-3 rounded-xl hover:bg-miun-card/20 transition-all duration-300 hover:translate-x-2">
                          <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover/feature:bg-green-500/30 transition-all duration-300 group-hover/feature:scale-110">
                            <feature.icon className="w-5 h-5 text-green-500" />
                          </div>
                          <span className="text-miun-text-secondary group-hover/feature:text-white transition-colors text-lg">
                            {feature.text}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="pt-4">
                      <Button 
                        className={`w-full text-xl py-8 transition-all duration-300 hover:scale-105 font-semibold relative overflow-hidden ${
                          plan.popular 
                            ? 'premium-gradient hover:shadow-2xl hover:shadow-orange-500/30 ring-2 ring-orange-500/30' 
                            : 'border-2 border-miun-border text-white hover:bg-miun-card hover:border-orange-500/50 hover:shadow-xl'
                        }`}
                        variant={plan.popular ? 'default' : 'outline'}
                        onClick={() => document.getElementById('cadastro')?.scrollIntoView({ behavior: 'smooth' })}
                      >
                        <span className="relative z-10 flex items-center justify-center">
                          {plan.cta}
                          <ArrowRight className="ml-3 w-6 h-6 transition-transform duration-300 group-hover:translate-x-1" />
                        </span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
          
          {/* Additional Info */}
          <div className="mt-16 text-center">
            <div className="bg-miun-card/30 backdrop-blur-sm rounded-2xl p-8 max-w-4xl mx-auto">
              <div className="flex flex-wrap justify-center gap-8 text-miun-text-secondary">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Sem taxa de configuração</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Cancele quando quiser</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Suporte 24/7</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Garantia de 30 dias</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Signup Form Section */}
      <section id="cadastro" className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-miun-dark via-miun-black to-miun-dark">
        <div className="relative max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
              Cadastre seu <span className="gradient-text">negócio</span>
            </h2>
            <p className="text-xl text-miun-text-secondary">
              Preencha os dados abaixo e comece a receber novos clientes hoje mesmo.
            </p>
          </div>

          <Card className="premium-feature-card">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Nome do Negócio *
                    </label>
                    <Input
                      placeholder="Ex: Restaurante do João"
                      value={formData.businessName}
                      onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                      className="bg-miun-card border-miun-border text-white"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Nome do Proprietário *
                    </label>
                    <Input
                      placeholder="Seu nome completo"
                      value={formData.ownerName}
                      onChange={(e) => setFormData({...formData, ownerName: e.target.value})}
                      className="bg-miun-card border-miun-border text-white"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Email *
                    </label>
                    <Input
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="bg-miun-card border-miun-border text-white"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Telefone *
                    </label>
                    <Input
                      placeholder="(11) 99999-9999"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="bg-miun-card border-miun-border text-white"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Categoria *
                    </label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                      <SelectTrigger className="bg-miun-card border-miun-border text-white">
                        <SelectValue placeholder="Selecione a categoria" />
                      </SelectTrigger>
                      <SelectContent className="bg-miun-card border-miun-border">
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Endereço *
                    </label>
                    <Input
                      placeholder="Rua, número, bairro, cidade"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      className="bg-miun-card border-miun-border text-white"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-white font-medium mb-2">
                    Descrição do Negócio
                  </label>
                  <Textarea
                    placeholder="Conte-nos mais sobre seu negócio, produtos e serviços..."
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="bg-miun-card border-miun-border text-white min-h-[120px]"
                  />
                </div>
                
                <Button 
                  type="submit"
                  className="w-full premium-gradient text-white text-lg py-6 hover:shadow-xl hover:shadow-orange-500/25 transition-all duration-300"
                >
                  <Zap className="mr-2 w-5 h-5" />
                  Cadastrar Meu Negócio
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                
                <p className="text-miun-text-secondary text-sm text-center">
                  Ao cadastrar, você concorda com nossos Termos de Uso e Política de Privacidade
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}