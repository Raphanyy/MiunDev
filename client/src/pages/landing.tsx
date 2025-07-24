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
  Utensils,
  Stethoscope,
  Hotel,
  Gamepad2,
  Wrench,
  Clock,
  Shield,
  Smartphone,
  Sparkles,
  Zap,
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Landing() {
  const [, setLocation] = useLocation();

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
      description: 'Encontre restaurantes, serviços de saúde, hotéis, lazer e muito mais com filtros avançados por categoria e localização.'
    },
    {
      icon: MapPin,
      title: 'Tudo Perto de Você',
      description: 'Descubra estabelecimentos em todas as categorias na sua região com distância exata e rotas otimizadas.'
    },
    {
      icon: Heart,
      title: 'Organize Seus Favoritos',
      description: 'Salve seus restaurantes preferidos, clínicas de confiança, hotéis testados e serviços aprovados em listas personalizadas.'
    },
    {
      icon: Star,
      title: 'Avaliações Completas',
      description: 'Leia experiências reais sobre comida, atendimento médico, hospedagem, entretenimento e serviços diversos.'
    },
    {
      icon: Users,
      title: 'Comunidade Diversa',
      description: 'Conecte-se com pessoas que compartilham recomendações sobre todos os aspectos da vida local.'
    },
    {
      icon: Smartphone,
      title: 'Tudo na Palma da Mão',
      description: 'Acesse informações completas sobre qualquer estabelecimento local, a qualquer hora, onde estiver.'
    }
  ];



  const userBenefits = [
    'Descubra os melhores restaurantes, clínicas, hotéis e serviços da sua região',
    'Economize tempo com recomendações personalizadas para todas as suas necessidades', 
    'Organize favoritos por categoria: comida, saúde, hospedagem, lazer e serviços',
    'Acesse avaliações detalhadas e fotos reais de cada estabelecimento',
    'Receba sugestões baseadas nas suas preferências e histórico de visitas',
    'Explore todas as categorias gratuitamente, sem restrições'
  ];

  const stats = [
    { number: '25K+', label: 'Lugares Descobertos' },
    { number: '100K+', label: 'Exploradores Ativos' },
    { number: '4.8', label: 'Satisfação dos Usuários' },
    { number: '150+', label: 'Cidades Mapeadas' }
  ];

  const categories = [
    {
      icon: Utensils,
      title: 'Comida & Bebidas',
      description: 'Restaurantes, cafés, bares, lanchonetes e muito mais',
      gradient: 'from-orange-500 to-red-500'
    },
    {
      icon: Stethoscope,
      title: 'Saúde & Bem-estar',
      description: 'Clínicas, hospitais, farmácias, academias e spas',
      gradient: 'from-green-500 to-emerald-500'
    },
    {
      icon: Hotel,
      title: 'Hotéis & Hospedagem',
      description: 'Hotéis, pousadas, hostels e acomodações locais',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Gamepad2,
      title: 'Lazer & Entretenimento',
      description: 'Cinemas, parques, museus, casas noturnas e diversão',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      icon: Wrench,
      title: 'Serviços Diversos',
      description: 'Oficinas, salões, pets, tecnologia e outros serviços',
      gradient: 'from-yellow-500 to-orange-500'
    }
  ];

  return (
    <div className="min-h-screen bg-miun-black text-white">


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
            Descubra restaurantes, serviços de saúde, hotéis, lazer e muito mais na sua região. 
            Explore, favorite e compartilhe experiências de todos os tipos com nossa comunidade.
          </p>
          
          <div className="flex justify-center mb-20 animate-fade-up animation-delay-500">
            <Button 
              size="lg"
              onClick={() => setLocation('/register')}
              className="premium-gradient text-white hover:shadow-xl hover:shadow-orange-500/25 text-lg px-10 py-6 transition-all duration-300 hover:scale-105"
            >
              <Zap className="mr-2 w-5 h-5" />
              Explorar Agora
              <ArrowRight className="ml-2 w-5 h-5" />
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
              Explore sua cidade como <span className="gradient-text miun-brand">nunca antes</span>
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

      {/* Categories Section */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-miun-dark to-miun-black overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-pink-500/5"></div>
        
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-miun-card/50 backdrop-blur-sm rounded-full border border-miun-border/50 mb-6">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span className="text-miun-text-secondary text-sm">Todas as Categorias</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight heading-text">
              Tudo que você <span className="gradient-text">precisa</span> está aqui
            </h2>
            <p className="text-xl md:text-2xl text-miun-text-secondary max-w-4xl mx-auto leading-relaxed">
              Explore estabelecimentos em todas as categorias da sua região
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.slice(0, 3).map((category, index) => (
              <div key={index} className="group relative">
                <div className="absolute -inset-2 bg-gradient-to-r opacity-0 group-hover:opacity-20 rounded-2xl blur-xl transition-all duration-300" 
                     style={{background: `linear-gradient(to right, var(--tw-gradient-stops))`}}></div>
                <div className="relative premium-card p-8 h-full transition-all duration-300 hover:scale-105 hover:shadow-xl">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${category.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <category.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-pink-500 transition-all duration-300">
                    {category.title}
                  </h3>
                  <p className="text-miun-text-secondary leading-relaxed group-hover:text-white transition-colors duration-300">
                    {category.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 max-w-4xl mx-auto">
            {categories.slice(3).map((category, index) => (
              <div key={index + 3} className="group relative">
                <div className="absolute -inset-2 bg-gradient-to-r opacity-0 group-hover:opacity-20 rounded-2xl blur-xl transition-all duration-300" 
                     style={{background: `linear-gradient(to right, var(--tw-gradient-stops))`}}></div>
                <div className="relative premium-card p-8 h-full transition-all duration-300 hover:scale-105 hover:shadow-xl">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${category.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <category.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-pink-500 transition-all duration-300">
                    {category.title}
                  </h3>
                  <p className="text-miun-text-secondary leading-relaxed group-hover:text-white transition-colors duration-300">
                    {category.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-16">
            <Button 
              size="lg"
              onClick={() => setLocation('/register')}
              className="premium-gradient text-white hover:shadow-xl hover:shadow-orange-500/25 text-lg px-10 py-6 transition-all duration-300 hover:scale-105"
            >
              <Search className="mr-2 w-5 h-5" />
              Explorar Todas as Categorias
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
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
              <span className="text-miun-text-secondary text-sm">Para Você</span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold mb-8 tracking-tight">
              Sua <span className="gradient-text">vida local</span> simplificada
            </h2>
            <p className="text-xl md:text-2xl text-miun-text-secondary max-w-4xl mx-auto leading-relaxed">
              De restaurantes a clínicas, de hotéis a serviços especializados. Tudo que você precisa da sua região, em um só lugar.
            </p>
          </div>

          {/* Benefits Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div>
                <h3 className="text-3xl md:text-4xl font-bold mb-8 gradient-text">
                  Descubra. Experimente. Compartilhe.
                </h3>
                <div className="space-y-6">
                  {userBenefits.map((benefit, index) => (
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
                  onClick={() => setLocation('/register')}
                  className="premium-gradient text-white hover:shadow-xl hover:shadow-orange-500/25 text-lg px-8 py-6 transition-all duration-300 hover:scale-105"
                >
                  Explorar Minha Região
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/20 to-pink-500/20 rounded-3xl blur-xl opacity-60"></div>
              <div className="relative premium-card p-10 transition-all duration-500 hover:scale-105">
                <div className="flex items-center mb-8">
                  <div className="w-16 h-16 rounded-2xl premium-gradient flex items-center justify-center mr-6">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xl">Carlos Mendes</h4>
                    <p className="text-miun-text-secondary">Explorador local • Rio de Janeiro</p>
                  </div>
                </div>
                <blockquote className="text-miun-text-secondary italic text-lg leading-relaxed mb-6">
                  "A Miun me ajudou a encontrar desde o melhor açaí da região até uma clínica veterinária excelente para meu pet. Não vivo mais sem!"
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
          <p className="text-xl md:text-2xl text-miun-text-secondary mb-12 max-w-4xl mx-auto leading-relaxed">Junte-se à comunidade que está transformando como descobrimos e vivenciamos nossa região</p>
          
          <div className="flex justify-center mb-10">
            <Button 
              size="lg"
              onClick={() => setLocation('/register')}
              className="premium-gradient text-white hover:shadow-xl hover:shadow-orange-500/25 text-xl px-12 py-6 transition-all duration-300 hover:scale-105"
            >
              <Zap className="mr-2 w-6 h-6" />
              Explorar Minha Região
              <ArrowRight className="ml-2 w-6 h-6" />
            </Button>
          </div>

          <div className="flex flex-wrap justify-center gap-8 text-miun-text-secondary text-sm">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Milhares de Estabelecimentos</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Avaliações da Comunidade</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Sempre Gratuito</span>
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
                Sua plataforma completa para descobrir os melhores estabelecimentos locais em todas as categorias: comida, saúde, hospedagem, lazer e serviços.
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
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Comida & Bebidas</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Saúde & Bem-estar</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Hotéis & Hospedagem</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Lazer & Entretenimento</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-all duration-300 hover:translate-x-1 inline-block">Serviços Diversos</a></li>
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