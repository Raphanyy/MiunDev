import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { 
  ArrowRight, 
  ArrowDown,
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
  const [scrolled, setScrolled] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  
  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout;
    
    const handleScroll = () => {
      const offset = window.scrollY;
      
      // Set scrolling state for smooth intermediate transition
      setScrolling(true);
      clearTimeout(scrollTimeout);
      
      // Update scrolled state based on scroll position
      setScrolled(offset > 50);
      
      // Clear scrolling state after scroll ends
      scrollTimeout = setTimeout(() => {
        setScrolling(false);
      }, 150);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, []);

  const [formData, setFormData] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    password: '',
    cnpj: '',
    category: '',
    address: '',
    description: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const businessBenefits = [
    {
      icon: Target,
      title: 'Visibilidade Máxima',
      description: 'Apareça na primeira página dos resultados e seja encontrado por milhares de clientes qualificados.'
    },
    {
      icon: Users,
      title: 'Clientes Qualificados',
      description: 'Conecte-se com pessoas genuinamente interessadas no que você oferece.'
    },
    {
      icon: BarChart3,
      title: 'Inteligência de Mercado',
      description: 'Dashboard com métricas avançadas e insights estratégicos para impulsionar vendas.'
    },
    {
      icon: Megaphone,
      title: 'Marketing Automatizado',
      description: 'Ferramentas de promoção e campanhas segmentadas já integradas na plataforma.'
    },
    {
      icon: Calendar,
      title: 'Gestão Inteligente',
      description: 'Sistema de agendamentos e otimização de horários para maximizar faturamento.'
    },
    {
      icon: Shield,
      title: 'Credibilidade Premium',
      description: 'Selo oficial, suporte 24/7 e posicionamento privilegiado para mais conversões.'
    }
  ];

  const businessStats = [
    { number: '8x', label: 'Mais visibilidade online' },
    { number: '65%', label: 'Aumento em novos clientes' },
    { number: '98%', label: 'Satisfação dos parceiros' },
    { number: '24/7', label: 'Suporte premium dedicado' }
  ];

  const plans = [
    {
      name: 'Básico',
      price: 'R$ 49,90',
      period: '/mês',
      icon: Building,
      color: 'from-blue-500 to-blue-600',
      features: [
        { icon: Camera, text: 'Galeria com 1 foto' },
        { icon: FileText, text: 'Descrição básica' },
        { icon: Search, text: 'Buscas gerais' },
        { icon: Star, text: 'Avaliações públicas' },
        { icon: MapPin, text: 'Localização e horários' },
        { icon: Globe, text: 'Alcance local' }
      ],
      cta: 'Começar Básico',
      popular: false
    },
    {
      name: 'Profissional',
      price: 'R$ 149,90',
      period: '/mês',
      icon: TrendingUp,
      color: 'from-orange-500 to-pink-500',
      features: [
        { icon: Camera, text: 'Galeria com 3 fotos' },
        { icon: FileText, text: 'Descrição completa' },
        { icon: MessageCircle, text: 'Contato direto' },
        { icon: Target, text: 'Destaque em categorias' },
        { icon: Megaphone, text: 'Promoções destacadas' },
        { icon: TrendingUp, text: 'Exposição prioritária' }
      ],
      cta: 'Escolher Profissional',
      popular: true
    },
    {
      name: 'Premium',
      price: 'R$ 249,90',
      period: '/mês',
      icon: Crown,
      color: 'from-purple-500 to-indigo-600',
      features: [
        { icon: Camera, text: 'Galeria com 5 fotos' },
        { icon: Sparkles, text: 'Recomendações automáticas' },
        { icon: Award, text: 'Selo Exclusivo Miun' },
        { icon: CalendarIcon, text: 'Agendamento integrado' },
        { icon: Link, text: 'Links personalizados' },
        { icon: Megaphone, text: 'Campanhas premium' }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      // Generate a temporary password if not provided
      const password = formData.password || `miun${Date.now()}`;
      
      const response = await fetch('/api/business/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          businessName: formData.businessName,
          ownerName: formData.ownerName,
          email: formData.email,
          phone: formData.phone,
          password: password,
          cnpj: formData.cnpj
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Store the token
        localStorage.setItem('businessToken', data.token);
        setSubmitMessage('Cadastro realizado com sucesso! Redirecionando...');
        
        // Redirect to business dashboard
        setTimeout(() => {
          setLocation('/business/dashboard');
        }, 2000);
      } else {
        setSubmitMessage(data.message || 'Erro no cadastro');
      }
    } catch (error) {
      console.error('Erro no cadastro:', error);
      setSubmitMessage('Erro interno. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-miun-black text-white dynamic-bg">
      {/* Global Floating Particles */}
      <div className="floating-particles">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className={`particle particle-${(i % 3) + 1}`}
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 20}s`,
              animationDuration: `${20 + Math.random() * 15}s`
            }}
          />
        ))}
      </div>
      {/* Header - Integrated with background */}
      <header className={`fixed top-0 w-full z-50 ${
        scrolled ? 'navbar-scroll' : scrolling ? 'navbar-scrolling' : 'navbar-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <button onClick={() => setLocation('/')} className="relative">
                <h1 className="text-3xl font-bold text-white tracking-tight miun-brand">Miun</h1>
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
              </button>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <Button 
                variant="ghost" 
                onClick={() => setLocation('/business-login')}
                className="text-miun-text-secondary hover:text-white transition-all duration-200 hover:scale-105"
              >
                Entrar no Painel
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
      <section className="relative pt-40 pb-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Content Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-miun-black/40 via-transparent to-miun-black/40"></div>
        
        <div className="relative max-w-6xl mx-auto text-center">
          <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50">
            <Crown className="w-4 h-4 text-orange-500" />
            <span className="text-miun-text-secondary text-sm">Plataforma Premium de Negócios Locais</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight heading-text animate-fade-in">
            <span className="text-white block mb-4">Nós Somos</span>
            <span className="gradient-text block">A Maior Vitrine Do Mundo</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-miun-text-secondary mb-16 max-w-4xl mx-auto leading-relaxed animate-fade-up animation-delay-300">Conecte-se com milhares de clientes em potencial todos os dias. Sua empresa na maior plataforma de descoberta local do Brasil, onde oportunidades se transformam em resultados reais.</p>
          
          <div className="flex justify-center mb-20 animate-fade-up animation-delay-500">
            <Button 
              size="lg"
              onClick={() => document.getElementById('planos')?.scrollIntoView({ behavior: 'smooth' })}
              className="premium-gradient text-white hover:shadow-xl hover:shadow-orange-500/25 text-lg px-10 py-6 transition-all duration-300 hover:scale-105"
            >
              <Zap className="mr-2 w-5 h-5" />
              Faça Parte da Miun
              <ArrowDown className="ml-2 w-5 h-5" />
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
      <section className="relative py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50 mb-6">
              <Award className="w-4 h-4 text-orange-500" />
              <span className="text-miun-text-secondary text-sm">Vantagens Exclusivas</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight heading-text">Sua empresa no <span className="gradient-text miun-brand">próximo nível</span></h2>
            <p className="text-xl md:text-2xl text-miun-text-secondary max-w-4xl mx-auto leading-relaxed">Um parceiro estratégico completo para transformar sua presença digital</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {businessBenefits.map((benefit, index) => (
              <Card key={index} className="premium-feature-card group h-full">
                <CardHeader className="relative pb-4">
                  <div className="w-14 h-14 rounded-2xl premium-gradient flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <benefit.icon className="w-7 h-7 text-white" />
                  </div>
                  <CardTitle className="text-xl text-white mb-2 group-hover:gradient-text transition-all duration-300">{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-miun-text-secondary text-sm leading-relaxed">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      {/* Plans Section */}
      <section id="planos" className="relative py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50 mb-8">
              <Crown className="w-4 h-4 text-orange-500" />
              <span className="text-miun-text-secondary text-sm">Planos Premium</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight heading-text">Invista no <span className="gradient-text">seu sucesso</span></h2>
            <p className="text-xl md:text-2xl text-miun-text-secondary max-w-4xl mx-auto leading-relaxed">Planos desenvolvidos para cada negócio</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {plans.map((plan, index) => (
              <div key={index} className={`relative transform transition-all duration-500 ${plan.popular ? 'lg:scale-105 lg:z-10' : ''}`}>
                {/* Subtle glow for Popular Plan */}
                {plan.popular && (
                  <div className="absolute -inset-2 bg-gradient-to-r from-orange-500/10 to-pink-500/10 rounded-2xl blur-xl"></div>
                )}
                
                <Card className={`premium-feature-card relative h-full group ${plan.popular ? 'ring-1 ring-orange-500/40 shadow-xl shadow-orange-500/10' : ''}`}>
                  {plan.popular && (
                    <div className="absolute top-4 right-4 z-10">
                      <div className="premium-gradient px-3 py-1 rounded-md text-white text-xs font-medium shadow-lg">
                        Recomendado
                      </div>
                    </div>
                  )}
                  
                  <CardHeader className="text-center pb-6 pt-6">
                    <div className="flex justify-center mb-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${plan.color} flex items-center justify-center shadow-lg transform hover:scale-110 transition-all duration-300`}>
                        <plan.icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    
                    <CardTitle className="text-2xl text-white mb-3 font-bold">{plan.name}</CardTitle>
                    
                    <div className="flex items-baseline justify-center mb-6">
                      <span className="text-3xl md:text-4xl font-bold gradient-text">{plan.price}</span>
                      <span className="text-miun-text-secondary ml-1 text-sm">{plan.period}</span>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4 pb-6">
                    <div className="space-y-2.5">
                      {plan.features.map((feature, featureIndex) => (
                        <div key={featureIndex} className="flex items-center gap-3 group/feature">
                          <div className="w-4 h-4 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                            <feature.icon className="w-2.5 h-2.5 text-green-500" />
                          </div>
                          <span className="text-miun-text-secondary text-sm">
                            {feature.text}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="pt-4">
                      <Button 
                        className={`w-full text-base py-6 transition-all duration-300 hover:scale-[1.02] font-medium ${
                          plan.popular 
                            ? 'premium-gradient hover:shadow-xl hover:shadow-orange-500/20' 
                            : 'border border-miun-border text-white hover:bg-miun-card hover:border-orange-500/50'
                        }`}
                        variant={plan.popular ? 'default' : 'outline'}
                        onClick={() => document.getElementById('cadastro')?.scrollIntoView({ behavior: 'smooth' })}
                      >
                        {plan.cta}
                        <ArrowRight className="ml-2 w-4 h-4" />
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
      {/* Testimonials Section */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-miun-black to-miun-dark overflow-hidden">
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50 mb-6">
              <MessageCircle className="w-4 h-4 text-orange-500" />
              <span className="text-miun-text-secondary text-sm">Histórias de Sucesso</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight heading-text">Quem confia <span className="gradient-text">cresce junto</span></h2>
            <p className="text-xl md:text-2xl text-miun-text-secondary max-w-4xl mx-auto leading-relaxed">Empresários na Miun estão vendo resultados extraordinários em visibilidade e faturamento.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="premium-feature-card group">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="flex text-orange-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-miun-text-secondary text-lg mb-6 leading-relaxed">"Em 3 meses na Miun, dobrei minha clientela. A visibilidade que ganhei foi impressionante - agora recebo pedidos todos os dias através da plataforma."</p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 flex items-center justify-center mr-4">
                    <span className="text-white font-bold">MC</span>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold">Maria Clara</h4>
                    <p className="text-miun-text-secondary text-sm">Proprietária - Café Aroma</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="premium-feature-card group">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="flex text-orange-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-miun-text-secondary text-lg mb-6 leading-relaxed">"A Miun transformou minha academia. O número de matrículas aumentou 80% e finalmente consigo competir com as grandes redes da região."</p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center mr-4">
                    <span className="text-white font-bold">RS</span>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold">Roberto Silva</h4>
                    <p className="text-miun-text-secondary text-sm">Dono - Academia Strong</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="premium-feature-card group">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="flex text-orange-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-miun-text-secondary text-lg mb-6 leading-relaxed">"Como pequena empresa, nunca imaginei ter tanto alcance. A Miun me deu a oportunidade de mostrar meu trabalho para toda a cidade."</p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-500 to-teal-500 flex items-center justify-center mr-4">
                    <span className="text-white font-bold">AF</span>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold">Ana Fernandes</h4>
                    <p className="text-miun-text-secondary text-sm">Fundadora - Beleza Natural</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      {/* Signup Form Section */}
      <section id="cadastro" className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-miun-dark via-miun-black to-miun-dark">
        <div className="relative max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50 mb-6">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span className="text-miun-text-secondary text-sm">Contato Direto</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight heading-text">Cadastre <span className="gradient-text">seu negócio</span></h2>
            <p className="text-xl text-miun-text-secondary">Junte-se aos milhares de empresários que já estão impulsionando seus negócios na Miun. Crie sua conta empresarial e comece a atrair mais clientes hoje mesmo.</p>
          </div>

          <Card className="premium-feature-card">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Nome Completo *
                    </label>
                    <Input
                      placeholder="Digite seu nome completo"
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
                      CNPJ (opcional)
                    </label>
                    <Input
                      placeholder="00.000.000/0001-00"
                      value={formData.cnpj}
                      onChange={(e) => setFormData({...formData, cnpj: e.target.value})}
                      className="bg-miun-card border-miun-border text-white"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Nome do Negócio *
                    </label>
                    <Input
                      placeholder="Nome do seu negócio"
                      value={formData.businessName}
                      onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                      className="bg-miun-card border-miun-border text-white"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-white font-medium mb-2">
                    Categoria do Negócio *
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
                    Como podemos ajudar? *
                  </label>
                  <Textarea
                    placeholder="Descreva seu negócio, objetivos e como podemos ajudar você a alcançar mais clientes..."
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="bg-miun-card border-miun-border text-white min-h-[120px]"
                    required
                  />
                </div>
                
                <Button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full premium-gradient text-white text-lg py-6 hover:shadow-xl hover:shadow-orange-500/25 transition-all duration-300 disabled:opacity-50"
                >
                  <MessageCircle className="mr-2 w-5 h-5" />
                  {isSubmitting ? 'Cadastrando...' : 'Cadastre seu negócio'}
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                
                {submitMessage && (
                  <p className={`text-center ${submitMessage.includes('sucesso') ? 'text-green-400' : 'text-red-400'}`}>
                    {submitMessage}
                  </p>
                )}
                
                <p className="text-miun-text-secondary text-sm text-center">
                  Ao enviar, você concorda com nossos Termos de Uso e Política de Privacidade. Nossa equipe entrará em contato em até 24 horas.
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
      {/* Premium Footer */}
      <footer className="relative bg-gradient-to-br from-miun-black via-miun-dark to-miun-black border-t border-miun-border/50 py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-t from-miun-black/50 to-transparent"></div>
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent"></div>
        
        <div className="relative max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="md:col-span-2">
              <div className="flex items-center mb-6">
                <div className="relative">
                  <h4 className="text-3xl font-bold text-white tracking-tight miun-brand">Miun</h4>
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                </div>
              </div>
              <p className="text-miun-text-secondary text-lg mb-8 max-w-md leading-relaxed">
                Conectando você aos melhores estabelecimentos da sua região com tecnologia de ponta e design premium.
              </p>
              <div className="flex space-x-6">
                <a href="#" className="text-miun-text-secondary hover:text-orange-500 transition-all duration-300 hover:scale-110 flex items-center gap-2">
                  📸 Instagram
                </a>
                <a href="#" className="text-miun-text-secondary hover:text-orange-500 transition-all duration-300 hover:scale-110 flex items-center gap-2">
                  📘 Facebook
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="text-xl font-semibold text-white mb-6">Produto</h4>
              <ul className="space-y-3 text-miun-text-secondary">
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Funcionalidades</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Preços</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Para Negócios</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">API</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-xl font-semibold text-white mb-6">Suporte</h4>
              <ul className="space-y-3 text-miun-text-secondary">
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Central de Ajuda</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Contato</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Status</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Comunidade</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-miun-border/50 mt-16 pt-12 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex flex-wrap gap-6 text-miun-text-secondary text-sm">
              <a href="#" className="hover:text-orange-500 transition-colors">Termos de Uso</a>
              <a href="#" className="hover:text-orange-500 transition-colors">Privacidade</a>
              <a href="#" className="hover:text-orange-500 transition-colors">Cookies</a>
              <a href="#" className="hover:text-orange-500 transition-colors">LGPD</a>
            </div>
            <div className="text-miun-text-secondary text-sm">
              <p>&copy; 2024 Miun. Todos os direitos reservados.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}