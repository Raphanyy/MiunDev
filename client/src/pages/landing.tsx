import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { 
  ArrowRight, 
  Check, 
  Star, 
  MapPin, 
  Search, 
  Heart, 
  Users, 
  ShoppingBag,
  Clock,
  TrendingUp,
  Shield,
  Smartphone,
  Sparkles,
  Zap,
  Globe,
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Landing() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'usuarios' | 'negocios'>('usuarios');
  const [scrolled, setScrolled] = useState(false);
  const [scrolling, setScrolling] = useState(false);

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

  const features = [
    {
      icon: Search,
      title: 'Busca Inteligente',
      description: 'Encontre exatamente o que precisa com nossa busca avançada por categoria, localização e preferências.'
    },
    {
      icon: MapPin,
      title: 'Localização Precisa',
      description: 'Descubra estabelecimentos próximos a você com GPS integrado e rotas otimizadas.'
    },
    {
      icon: Heart,
      title: 'Favoritos Sincronizados',
      description: 'Salve seus lugares preferidos e acesse de qualquer dispositivo, sempre atualizados.'
    },
    {
      icon: Star,
      title: 'Avaliações Reais',
      description: 'Leia e compartilhe experiências autênticas de outros usuários da comunidade.'
    },
    {
      icon: Shield,
      title: 'Segurança Garantida',
      description: 'Seus dados protegidos com criptografia de ponta e privacidade respeitada.'
    },
    {
      icon: Smartphone,
      title: 'Mobile First',
      description: 'Interface otimizada para celular, mas funciona perfeitamente em qualquer dispositivo.'
    }
  ];

  const businessBenefits = [
    'Aumente sua visibilidade local',
    'Conecte-se com novos clientes',
    'Gerencie avaliações e feedback',
    'Analytics detalhados de performance',
    'Suporte dedicado para negócios',
    'Ferramentas de marketing integradas'
  ];

  const userBenefits = [
    'Descubra novos lugares incríveis',
    'Economize tempo com busca inteligente',
    'Compartilhe suas experiências',
    'Acesse informações atualizadas',
    'Interface simples e intuitiva',
    'Completamente gratuito'
  ];

  const stats = [
    { number: '25K+', label: 'Estabelecimentos' },
    { number: '100K+', label: 'Usuários Ativos' },
    { number: '4.8', label: 'Avaliação Média' },
    { number: '150+', label: 'Cidades' }
  ];

  return (
    <div className="min-h-screen bg-miun-black text-white dynamic-bg">
      {/* Global Floating Particles */}
      <div className="floating-particles">
        {[...Array(25)].map((_, i) => (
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
          <div className="flex justify-between items-center h-20 relative z-10">
            <div className="flex items-center">
              <div className="relative">
                <h1 className="text-3xl font-bold text-white tracking-tight miun-brand">Miun</h1>
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <Button 
                variant="ghost" 
                onClick={() => setLocation('/login')}
                className="text-miun-text-secondary hover:text-white transition-all duration-200 hover:scale-105"
              >
                Entrar
              </Button>
              <Button 
                onClick={() => setLocation('/register')}
                className="premium-gradient text-white hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-200 hover:scale-105"
              >
                Começar Grátis
              </Button>
            </div>
          </div>
        </div>
      </header>
      {/* Hero Section */}
      <section className="relative pt-40 pb-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Enhanced Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-miun-black/80 via-miun-dark/60 to-miun-black/80"></div>
        
        {/* Floating Particles */}
        <div className="floating-particles">
          {[...Array(12)].map((_, i) => (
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

        {/* Morphing Blobs */}
        <div className="morphing-blob blob-1"></div>
        <div className="morphing-blob blob-2"></div>
        <div className="morphing-blob blob-3"></div>

        {/* Shooting Stars */}
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="shooting-star"
            style={{
              top: `${Math.random() * 50}%`,
              animationDelay: `${i * 2}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          />
        ))}

        <div className="absolute top-20 left-1/4 w-72 h-72 bg-orange-500/5 rounded-full blur-3xl pulse-glow"></div>
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-pink-500/5 rounded-full blur-3xl pulse-glow"></div>
        
        <div className="relative max-w-5xl mx-auto text-center">
          <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50">
            <Sparkles className="w-4 h-4 text-orange-500" />
            <span className="text-miun-text-secondary text-sm">Seu Hub de Conexões e Experiências Reais</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 tracking-tight miun-brand">
            <span className="inline-block animate-fade-in">M</span>
            <span className="inline-block animate-fade-in animation-delay-100">i</span>
            <span className="inline-block animate-fade-in animation-delay-200">u</span>
            <span className="inline-block animate-fade-in animation-delay-300">n</span>
          </h1>
          
          <p className="text-4xl md:text-5xl gradient-text font-semibold mb-8 animate-fade-up heading-text">
            Tudo em um só lugar
          </p>
          
          <p className="text-xl md:text-2xl text-miun-text-secondary mb-16 max-w-4xl mx-auto leading-relaxed animate-fade-up animation-delay-300">
            A plataforma que conecta você aos melhores estabelecimentos da sua região. 
            Descubra, avalie e compartilhe experiências únicas em um só lugar.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-20 animate-fade-up animation-delay-500">
            <Button 
              size="lg"
              onClick={() => setLocation('/register')}
              className="premium-gradient text-white hover:shadow-xl hover:shadow-orange-500/25 text-lg px-10 py-6 transition-all duration-300 hover:scale-105"
            >
              <Zap className="mr-2 w-5 h-5" />
              Explorar Agora
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={() => setLocation('/business')}
              className="border-miun-border/50 text-white hover:bg-miun-card/50 backdrop-blur-sm text-lg px-10 py-6 transition-all duration-300 hover:scale-105"
            >
              <Globe className="mr-2 w-5 h-5" />
              Para Negócios
            </Button>
          </div>

          {/* Enhanced Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 animate-fade-up animation-delay-700">
            {stats.map((stat, index) => (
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
      {/* Features Section */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-miun-black to-miun-dark overflow-hidden">
        {/* Enhanced Background Pattern */}
        <div className="floating-particles">
          {[...Array(8)].map((_, i) => (
            <div
              key={i + 20}
              className={`particle particle-${(i % 3) + 1}`}
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 20}s`,
                animationDuration: `${25 + Math.random() * 10}s`
              }}
            />
          ))}
        </div>
        <div className="absolute inset-0 opacity-5">
          <div className="grid grid-cols-12 gap-4 h-full">
            {[...Array(48)].map((_, i) => (
              <div key={i} className="border-l border-orange-500/20 h-full"></div>
            ))}
          </div>
        </div>
        
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50 mb-6">
              <Award className="w-4 h-4 text-orange-500" />
              <span className="text-miun-text-secondary text-sm">Recursos Premium</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight heading-text">
              Por que escolher a <span className="gradient-text miun-brand">Miun</span>?
            </h2>
            <p className="text-xl md:text-2xl text-miun-text-secondary max-w-4xl mx-auto leading-relaxed">Uma plataforma completa e intuitiva que revoluciona a forma como você descobre e se conecta com estabelecimentos locais, serviços ou experiências únicas.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="premium-feature-card group">
                <CardHeader className="relative">
                  <div className="w-16 h-16 rounded-2xl premium-gradient flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl text-white mb-3 group-hover:gradient-text transition-all duration-300">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-miun-text-secondary text-lg leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      {/* Benefits Section */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-miun-black via-miun-dark/50 to-miun-black overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-full h-full">
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" className="text-orange-500/10"/>
            </svg>
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50 mb-6">
              <Heart className="w-4 h-4 text-orange-500" />
              <span className="text-miun-text-secondary text-sm">Para Todos</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight">
              Benefícios para <span className="gradient-text">todos</span>
            </h2>
            <p className="text-xl md:text-2xl text-miun-text-secondary max-w-4xl mx-auto leading-relaxed">
              Seja você um usuário ou proprietário de negócio, a Miun tem soluções perfeitas.
            </p>
          </div>

          {/* Premium Tab Selection */}
          <div className="flex justify-center mb-16">
            <div className="bg-miun-card/50 backdrop-blur-sm rounded-2xl p-3 flex border border-miun-border/50">
              <button
                onClick={() => setActiveTab('usuarios')}
                className={`px-8 py-4 rounded-xl transition-all duration-300 flex items-center gap-3 text-lg font-medium ${
                  activeTab === 'usuarios' 
                    ? 'premium-gradient text-white shadow-lg' 
                    : 'text-miun-text-secondary hover:text-white hover:bg-miun-card/30'
                }`}
              >
                <Users className="w-5 h-5" />
                Para Usuários
              </button>
              <button
                onClick={() => setActiveTab('negocios')}
                className={`px-8 py-4 rounded-xl transition-all duration-300 flex items-center gap-3 text-lg font-medium ${
                  activeTab === 'negocios' 
                    ? 'premium-gradient text-white shadow-lg' 
                    : 'text-miun-text-secondary hover:text-white hover:bg-miun-card/30'
                }`}
              >
                <ShoppingBag className="w-5 h-5" />
                Para Negócios
              </button>
            </div>
          </div>

          {/* Benefits Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div>
                <h3 className="text-3xl md:text-4xl font-bold mb-8 gradient-text">
                  {activeTab === 'usuarios' ? 'Explore sem limites' : 'Cresça seu negócio'}
                </h3>
                <div className="space-y-6">
                  {(activeTab === 'usuarios' ? userBenefits : businessBenefits).map((benefit, index) => (
                    <div key={index} className="flex items-start gap-4 group">
                      <div className="w-8 h-8 rounded-full premium-gradient flex items-center justify-center mt-1 flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-miun-text-secondary text-lg leading-relaxed group-hover:text-white transition-colors duration-300">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="pt-4">
                <Button 
                  size="lg"
                  onClick={() => setLocation(activeTab === 'usuarios' ? '/register' : '/business')}
                  className="premium-gradient text-white hover:shadow-xl hover:shadow-orange-500/25 text-lg px-8 py-6 transition-all duration-300 hover:scale-105"
                >
                  {activeTab === 'usuarios' ? 'Começar a Explorar' : 'Cadastrar Negócio'}
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-3xl blur-xl opacity-60"></div>
              <div className="relative premium-card p-10 transition-all duration-500 hover:scale-105">
                <div className="flex items-center mb-8">
                  <div className="w-16 h-16 rounded-2xl premium-gradient flex items-center justify-center mr-6">
                    {activeTab === 'usuarios' ? 
                      <Users className="w-8 h-8 text-white" /> : 
                      <TrendingUp className="w-8 h-8 text-white" />
                    }
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xl">
                      {activeTab === 'usuarios' ? 'Maria Silva' : 'Restaurante Sabor Local'}
                    </h4>
                    <p className="text-miun-text-secondary">
                      {activeTab === 'usuarios' ? 'Usuária ativa há 2 anos' : 'Cliente desde 2023'}
                    </p>
                  </div>
                </div>
                <blockquote className="text-miun-text-secondary italic text-lg leading-relaxed mb-6">
                  {activeTab === 'usuarios' 
                    ? '"A Miun mudou completamente como eu descubro novos lugares. Agora sempre encontro exatamente o que procuro!"'
                    : '"Desde que entramos na Miun, nosso movimento aumentou 40%. A plataforma realmente funciona!"'
                  }
                </blockquote>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((star) => (
                    <Star key={star} className="w-6 h-6 text-orange-500 fill-current" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* CTA Section */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-miun-dark via-miun-black to-miun-dark overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-pink-500/10"></div>
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-pink-500/50 to-transparent"></div>
        
        <div className="relative max-w-5xl mx-auto text-center">
          <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50">
            <Sparkles className="w-4 h-4 text-orange-500" />
            <span className="text-miun-text-secondary text-sm">Comece Agora</span>
          </div>
          
          <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight">
            Pronto para <span className="gradient-text">começar</span>?
          </h2>
          <p className="text-xl md:text-2xl text-miun-text-secondary mb-12 max-w-4xl mx-auto leading-relaxed">Junte-se a milhares de usuários que já descobriram a melhor forma de explorar</p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-10">
            <Button 
              size="lg"
              onClick={() => setLocation('/register')}
              className="premium-gradient text-white hover:shadow-xl hover:shadow-orange-500/25 text-xl px-12 py-6 transition-all duration-300 hover:scale-105"
            >
              <Zap className="mr-2 w-6 h-6" />
              Começar Grátis Agora
              <ArrowRight className="ml-2 w-6 h-6" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={() => setLocation('/business')}
              className="border-miun-border/50 text-white hover:bg-miun-card/50 backdrop-blur-sm text-xl px-12 py-6 transition-all duration-300 hover:scale-105"
            >
              Para Negócios
            </Button>
          </div>

          <div className="flex flex-wrap justify-center gap-8 text-miun-text-secondary text-sm">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Explore Novos Locais</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Descubra Novos Roteiros</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Suporte 24/7</span>
            </div>
          </div>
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