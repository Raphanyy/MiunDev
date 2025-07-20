import { useState, memo } from 'react';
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

function Landing() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'usuarios' | 'negocios'>('usuarios');

  const stats = [
    { number: '5K+', label: 'Estabelecimentos' },
    { number: '50K+', label: 'Usuários Ativos' },
    { number: '4.8', label: 'Avaliação Média' },
    { number: '100+', label: 'Cidades' }
  ];

  const features = [
    {
      icon: Search,
      title: 'Busca Inteligente',
      description: 'Encontre exatamente o que precisa com nossa busca avançada por categoria, localização e preferências.'
    },
    {
      icon: MapPin,
      title: 'Localização Precisa',
      description: 'Descubra estabelecimentos próximos com geolocalização em tempo real e direções precisas.'
    },
    {
      icon: Heart,
      title: 'Favoritos Personalizados',
      description: 'Salve seus lugares preferidos e crie listas personalizadas para diferentes ocasiões.'
    },
    {
      icon: Star,
      title: 'Avaliações Reais',
      description: 'Leia avaliações autênticas de outros usuários e compartilhe suas próprias experiências.'
    },
    {
      icon: Clock,
      title: 'Informações Atualizadas',
      description: 'Horários de funcionamento, contatos e informações sempre atualizadas em tempo real.'
    },
    {
      icon: Shield,
      title: 'Segurança e Confiança',
      description: 'Plataforma segura com verificação de estabelecimentos e proteção de dados.'
    }
  ];

  const userBenefits = [
    'Descubra estabelecimentos exclusivos na sua região',
    'Receba recomendações personalizadas baseadas no seu perfil',
    'Acesse informações detalhadas e avaliações reais',
    'Salve seus favoritos e crie listas personalizadas',
    'Navegue com interface intuitiva e busca avançada'
  ];

  const businessBenefits = [
    'Aumente sua visibilidade para clientes locais',
    'Gerencie informações e horários em tempo real',
    'Receba avaliações e feedback dos clientes',
    'Acesse estatísticas detalhadas do seu negócio',
    'Conecte-se com sua comunidade local'
  ];

  return (
    <div className="min-h-screen bg-miun-black text-white">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 navbar-glass">
        <div className="container-miun">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold miun-brand gradient-text">Miun</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                onClick={() => setLocation('/auth')}
                className="text-white hover:text-miun-orange"
              >
                Entrar
              </Button>
              <Button 
                onClick={() => setLocation('/register')}
                className="premium-gradient text-white"
              >
                Faça Parte
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container-miun text-center">
          <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 premium-card rounded-full">
            <Sparkles className="w-4 h-4 text-miun-orange" />
            <span className="text-miun-text-secondary text-sm">Seu Hub de Conexões Locais</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 miun-brand">
            Miun
          </h1>
          
          <p className="text-3xl md:text-4xl gradient-text font-semibold mb-6 heading-text">
            Tudo em um só lugar
          </p>
          
          <p className="text-xl text-miun-text-secondary mb-12 max-w-3xl mx-auto">
            A plataforma que conecta você aos melhores estabelecimentos da sua região. 
            Descubra, avalie e compartilhe experiências únicas.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button 
              size="lg"
              onClick={() => setLocation('/register')}
              className="premium-gradient text-white text-lg px-8 py-4"
            >
              <Zap className="mr-2 w-5 h-5" />
              Comece Explorando Hoje
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={() => setLocation('/business')}
              className="border-miun-border text-white hover:bg-miun-card text-lg px-8 py-4"
            >
              <Globe className="mr-2 w-5 h-5" />
              Para Negócios
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="premium-card p-6">
                  <div className="text-3xl md:text-4xl font-bold gradient-text mb-2">
                    {stat.number}
                  </div>
                  <p className="text-miun-text-secondary text-sm">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-miun-dark">
        <div className="container-miun">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 premium-card rounded-full mb-6">
              <Award className="w-4 h-4 text-miun-orange" />
              <span className="text-miun-text-secondary text-sm">Recursos Premium</span>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-bold mb-6 heading-text">
              Por que escolher a <span className="gradient-text miun-brand">Miun</span>?
            </h2>
            <p className="text-lg text-miun-text-secondary max-w-3xl mx-auto">
              Uma plataforma completa e intuitiva que revoluciona como você descobre estabelecimentos locais.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="premium-feature-card">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg premium-gradient flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl text-white">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-miun-text-secondary">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4">
        <div className="container-miun">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 premium-card rounded-full mb-6">
              <Heart className="w-4 h-4 text-miun-orange" />
              <span className="text-miun-text-secondary text-sm">Para Todos</span>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Benefícios para <span className="gradient-text">todos</span>
            </h2>
            <p className="text-lg text-miun-text-secondary max-w-3xl mx-auto">
              Seja usuário ou proprietário de negócio, a Miun tem soluções perfeitas.
            </p>
          </div>

          {/* Tab Selection */}
          <div className="flex justify-center mb-12">
            <div className="premium-card rounded-xl p-2 flex">
              <button
                onClick={() => setActiveTab('usuarios')}
                className={`px-6 py-3 rounded-lg transition-all flex items-center gap-2 ${
                  activeTab === 'usuarios' 
                    ? 'premium-gradient text-white' 
                    : 'text-miun-text-secondary hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                Para Usuários
              </button>
              <button
                onClick={() => setActiveTab('negocios')}
                className={`px-6 py-3 rounded-lg transition-all flex items-center gap-2 ${
                  activeTab === 'negocios' 
                    ? 'premium-gradient text-white' 
                    : 'text-miun-text-secondary hover:text-white'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                Para Negócios
              </button>
            </div>
          </div>

          {/* Benefits Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h3 className="text-2xl md:text-3xl font-bold gradient-text">
                {activeTab === 'usuarios' ? 'Explore sem limites' : 'Cresça seu negócio'}
              </h3>
              <div className="space-y-4">
                {(activeTab === 'usuarios' ? userBenefits : businessBenefits).map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full premium-gradient flex items-center justify-center mt-1 flex-shrink-0">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-miun-text-secondary">{benefit}</span>
                  </div>
                ))}
              </div>
              
              <div className="pt-4">
                <Button 
                  size="lg"
                  onClick={() => setLocation(activeTab === 'usuarios' ? '/register' : '/business')}
                  className="premium-gradient text-white px-6 py-3"
                >
                  {activeTab === 'usuarios' ? 'Começar a Explorar' : 'Cadastrar Negócio'}
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="premium-card p-8">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 rounded-lg premium-gradient flex items-center justify-center mr-4">
                    {activeTab === 'usuarios' ? 
                      <Users className="w-6 h-6 text-white" /> : 
                      <TrendingUp className="w-6 h-6 text-white" />
                    }
                  </div>
                  <div>
                    <h4 className="font-bold text-white">
                      {activeTab === 'usuarios' ? 'Maria Silva' : 'Restaurante Sabor Local'}
                    </h4>
                    <p className="text-miun-text-secondary text-sm">
                      {activeTab === 'usuarios' ? 'Usuária ativa há 2 anos' : 'Cliente desde 2023'}
                    </p>
                  </div>
                </div>
                <blockquote className="text-miun-text-secondary italic mb-4">
                  {activeTab === 'usuarios' 
                    ? '"A Miun mudou como eu descubro novos lugares. Sempre encontro o que procuro!"'
                    : '"Desde que entramos na Miun, nosso movimento aumentou 40%. A plataforma funciona!"'
                  }
                </blockquote>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((star) => (
                    <Star key={star} className="w-5 h-5 text-miun-orange fill-current" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-miun-dark">
        <div className="container-miun text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 premium-card rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-miun-orange" />
            <span className="text-miun-text-secondary text-sm">Comece Agora</span>
          </div>
          
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Pronto para <span className="gradient-text">começar</span>?
          </h2>
          <p className="text-lg text-miun-text-secondary mb-10 max-w-3xl mx-auto">
            Junte-se a milhares de usuários que descobriram a melhor forma de explorar
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button 
              size="lg"
              onClick={() => setLocation('/register')}
              className="premium-gradient text-white text-lg px-10 py-4"
            >
              <Zap className="mr-2 w-5 h-5" />
              Comece Explorando Hoje
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={() => setLocation('/business')}
              className="border-miun-border text-white hover:bg-miun-card text-lg px-10 py-4"
            >
              Para Negócios
            </Button>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-miun-text-secondary text-sm">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Explore Novos Locais</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Descubra Experiências</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Suporte 24/7</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-miun-black border-t border-miun-border py-16 px-4">
        <div className="container-miun">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center mb-4">
                <h4 className="text-2xl font-bold miun-brand gradient-text">Miun</h4>
              </div>
              <p className="text-miun-text-secondary mb-6 max-w-md">
                Conectando você aos melhores estabelecimentos da sua região com tecnologia de ponta.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-miun-text-secondary hover:text-miun-orange">
                  📸 Instagram
                </a>
                <a href="#" className="text-miun-text-secondary hover:text-miun-orange">
                  📘 Facebook
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Produto</h4>
              <ul className="space-y-2 text-miun-text-secondary">
                <li><a href="#" className="hover:text-miun-orange">Funcionalidades</a></li>
                <li><a href="#" className="hover:text-miun-orange">Preços</a></li>
                <li><a href="#" className="hover:text-miun-orange">Para Negócios</a></li>
                <li><a href="#" className="hover:text-miun-orange">API</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Suporte</h4>
              <ul className="space-y-2 text-miun-text-secondary">
                <li><a href="#" className="hover:text-miun-orange">Central de Ajuda</a></li>
                <li><a href="#" className="hover:text-miun-orange">Contato</a></li>
                <li><a href="#" className="hover:text-miun-orange">Status</a></li>
                <li><a href="#" className="hover:text-miun-orange">Comunidade</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-miun-border mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex flex-wrap gap-4 text-miun-text-secondary text-sm">
              <a href="#" className="hover:text-miun-orange">Termos de Uso</a>
              <a href="#" className="hover:text-miun-orange">Privacidade</a>
              <a href="#" className="hover:text-miun-orange">Cookies</a>
              <a href="#" className="hover:text-miun-orange">LGPD</a>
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

export default memo(Landing);