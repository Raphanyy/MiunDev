import { Sparkles, Globe, Star, Compass, Zap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Explorar() {
  const features = [
    {
      icon: Globe,
      title: "Exploração Mundial",
      description: "Descubra experiências únicas ao redor do mundo"
    },
    {
      icon: Compass,
      title: "Navegação Inteligente",
      description: "Sistema de descoberta baseado em suas preferências"
    },
    {
      icon: Star,
      title: "Experiências Premium",
      description: "Acesso exclusivo a locais e eventos especiais"
    }
  ];

  return (
    <div className="min-h-screen bg-miun-black text-white relative overflow-hidden">
      {/* Premium Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-r from-orange-500/10 to-pink-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-orange-500/5 via-purple-500/5 to-blue-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Floating Particles */}
      <div className="floating-particles">
        {[...Array(15)].map((_, i) => (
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

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        <div className="text-center max-w-4xl mx-auto">
          {/* Premium Sparkle Icon */}
          <div className="relative mb-12 flex justify-center">
            <div className="premium-sparkle-container">
              <div className="sparkle-glow"></div>
              <Sparkles className="w-24 h-24 premium-sparkle-icon relative z-10" />
            </div>
          </div>
          
          {/* Premium Badge */}
          <div className="mb-8 inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-miun-card/50 to-miun-dark/50 backdrop-blur-xl rounded-full border border-miun-border/30">
            <div className="w-2 h-2 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full animate-pulse"></div>
            <span className="text-miun-text-secondary text-sm font-medium">Em Desenvolvimento</span>
            <div className="w-2 h-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full animate-pulse"></div>
          </div>
          
          {/* Premium Title */}
          <h1 className="text-5xl md:text-8xl font-bold mb-8 tracking-tight">
            <span className="block premium-gradient-text animate-fade-in">Explorar</span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-2xl md:text-3xl text-miun-text-secondary mb-6 font-light leading-relaxed animate-fade-up animation-delay-300">
            Volte em breve para
          </p>
          <p className="text-2xl md:text-3xl gradient-text mb-16 font-semibold animate-fade-up animation-delay-500">
            explorar mundialmente
          </p>

          {/* Premium Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 animate-fade-up animation-delay-700">
            {features.map((feature, index) => (
              <Card key={index} className="bg-miun-card/30 backdrop-blur-xl border-miun-border/30 hover:bg-miun-card/50 transition-all duration-300 hover:scale-105 group">
                <CardContent className="p-6 text-center">
                  <div className="mb-4 flex justify-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-orange-500/20 to-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <feature.icon className="w-6 h-6 text-orange-500" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-miun-text-secondary text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Premium CTA */}
          <div className="animate-fade-up animation-delay-900">
            <Button 
              disabled
              size="lg"
              className="premium-gradient text-white text-lg px-8 py-4 rounded-xl opacity-60 cursor-not-allowed"
            >
              <Zap className="mr-2 w-5 h-5" />
              Em Breve
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <p className="text-miun-text-secondary text-sm mt-4">
              Estamos preparando algo incrível para você
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}