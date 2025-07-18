import { useState } from 'react';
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
  Smartphone
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Landing() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'usuarios' | 'negocios'>('usuarios');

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
    <div className="min-h-screen bg-miun-black text-white">
      {/* Header */}
      <header className="bg-miun-dark border-b border-miun-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-white">Miun</h1>
            </div>
            
            <div className="hidden md:flex items-center space-x-4">
              <Button 
                variant="ghost" 
                onClick={() => setLocation('/app')}
                className="text-miun-text-secondary hover:text-white"
              >
                Entrar
              </Button>
              <Button 
                onClick={() => setLocation('/app')}
                className="gradient-bg text-white hover:opacity-90"
              >
                Começar Grátis
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Miun
          </h1>
          <p className="text-2xl md:text-3xl gradient-text font-semibold mb-8">
            Tudo em um só lugar
          </p>
          <p className="text-xl text-miun-text-secondary mb-12 max-w-3xl mx-auto leading-relaxed">
            A plataforma que conecta você aos melhores estabelecimentos da sua região. 
            Descubra, avalie e compartilhe experiências únicas em um só lugar.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button 
              size="lg"
              onClick={() => setLocation('/app')}
              className="gradient-bg text-white hover:opacity-90 text-lg px-8 py-4"
            >
              Explorar Agora
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-miun-border text-white hover:bg-miun-card text-lg px-8 py-4"
            >
              Para Negócios
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold gradient-text mb-2">
                  {stat.number}
                </div>
                <p className="text-miun-text-secondary text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-miun-dark">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Por que escolher a <span className="gradient-text">Miun</span>?
            </h2>
            <p className="text-xl text-miun-text-secondary max-w-3xl mx-auto">
              Uma plataforma completa e intuitiva que revoluciona a forma como você 
              descobre e se conecta com estabelecimentos locais.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="bg-miun-card border-miun-border hover:border-orange-500 transition-all duration-300">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center mb-4">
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
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Benefícios para todos
            </h2>
            <p className="text-xl text-miun-text-secondary">
              Seja você um usuário ou proprietário de negócio, a Miun tem soluções perfeitas.
            </p>
          </div>

          {/* Tab Selection */}
          <div className="flex justify-center mb-12">
            <div className="bg-miun-card rounded-lg p-2 flex">
              <button
                onClick={() => setActiveTab('usuarios')}
                className={`px-6 py-3 rounded-md transition-all duration-200 ${
                  activeTab === 'usuarios' 
                    ? 'gradient-bg text-white' 
                    : 'text-miun-text-secondary hover:text-white'
                }`}
              >
                <Users className="w-4 h-4 mr-2 inline" />
                Para Usuários
              </button>
              <button
                onClick={() => setActiveTab('negocios')}
                className={`px-6 py-3 rounded-md transition-all duration-200 ${
                  activeTab === 'negocios' 
                    ? 'gradient-bg text-white' 
                    : 'text-miun-text-secondary hover:text-white'
                }`}
              >
                <ShoppingBag className="w-4 h-4 mr-2 inline" />
                Para Negócios
              </button>
            </div>
          </div>

          {/* Benefits Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-6">
                {activeTab === 'usuarios' ? 'Explore sem limites' : 'Cresça seu negócio'}
              </h3>
              <div className="space-y-4">
                {(activeTab === 'usuarios' ? userBenefits : businessBenefits).map((benefit, index) => (
                  <div key={index} className="flex items-center">
                    <div className="w-6 h-6 rounded-full gradient-bg flex items-center justify-center mr-4 flex-shrink-0">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-miun-text-secondary">{benefit}</span>
                  </div>
                ))}
              </div>
              
              <div className="mt-8">
                <Button 
                  size="lg"
                  onClick={() => setLocation('/app')}
                  className="gradient-bg text-white hover:opacity-90"
                >
                  {activeTab === 'usuarios' ? 'Começar a Explorar' : 'Cadastrar Negócio'}
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="bg-miun-card border border-miun-border rounded-2xl p-8">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center mr-4">
                    {activeTab === 'usuarios' ? 
                      <Users className="w-6 h-6 text-white" /> : 
                      <TrendingUp className="w-6 h-6 text-white" />
                    }
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">
                      {activeTab === 'usuarios' ? 'Maria Silva' : 'Restaurante Sabor Local'}
                    </h4>
                    <p className="text-miun-text-secondary text-sm">
                      {activeTab === 'usuarios' ? 'Usuária ativa há 2 anos' : 'Cliente desde 2023'}
                    </p>
                  </div>
                </div>
                <blockquote className="text-miun-text-secondary italic">
                  {activeTab === 'usuarios' 
                    ? '"A Miun mudou completamente como eu descubro novos lugares. Agora sempre encontro exatamente o que procuro!"'
                    : '"Desde que entramos na Miun, nosso movimento aumentou 40%. A plataforma realmente funciona!"'
                  }
                </blockquote>
                <div className="flex mt-4">
                  {[1,2,3,4,5].map((star) => (
                    <Star key={star} className="w-4 h-4 text-orange-500 fill-current" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-miun-dark">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Pronto para começar?
          </h2>
          <p className="text-xl text-miun-text-secondary mb-8">
            Junte-se a milhares de usuários que já descobriram a melhor forma de explorar sua cidade.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={() => setLocation('/app')}
              className="gradient-bg text-white hover:opacity-90 text-lg px-8 py-4"
            >
              Começar Grátis Agora
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-miun-border text-white hover:bg-miun-card text-lg px-8 py-4"
            >
              Saiba Mais
            </Button>
          </div>

          <p className="text-miun-text-secondary text-sm mt-6">
            Sem compromisso • Cancele quando quiser • Suporte 24/7
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-miun-black border-t border-miun-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Miun</h4>
              <p className="text-miun-text-secondary text-sm mb-4">
                Conectando você aos melhores estabelecimentos da sua região.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-miun-text-secondary hover:text-orange-500 transition-colors">
                  📸 Instagram
                </a>
                <a href="#" className="text-miun-text-secondary hover:text-orange-500 transition-colors">
                  📘 Facebook
                </a>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Produto</h4>
              <ul className="space-y-2 text-sm text-miun-text-secondary">
                <li><a href="#" className="hover:text-orange-500 transition-colors">Funcionalidades</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Preços</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Para Negócios</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Suporte</h4>
              <ul className="space-y-2 text-sm text-miun-text-secondary">
                <li><a href="#" className="hover:text-orange-500 transition-colors">Central de Ajuda</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Contato</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Status</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Comunidade</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-miun-text-secondary">
                <li><a href="#" className="hover:text-orange-500 transition-colors">Termos de Uso</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Privacidade</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">Cookies</a></li>
                <li><a href="#" className="hover:text-orange-500 transition-colors">LGPD</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-miun-border mt-8 pt-8 text-center text-miun-text-secondary text-sm">
            <p>&copy; 2024 Miun. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}