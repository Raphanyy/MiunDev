import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  // Smooth scroll effect when component mounts
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  return (
    <div className="min-h-screen bg-miun-black text-white flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-8">
          <AlertCircle className="w-12 h-12 text-red-500" />
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white">
          404
        </h1>
        
        <p className="text-xl md:text-2xl text-miun-text-secondary mb-12 max-w-2xl mx-auto">
          Página não encontrada
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            onClick={() => setLocation('/')}
            className="premium-gradient text-white hover:shadow-lg hover:shadow-orange-500/25 transition-all duration-200"
            size="lg"
          >
            <Home className="mr-2 w-5 h-5" />
            Voltar ao Início
          </Button>
          
          <Button 
            onClick={() => setLocation('/business')}
            variant="outline"
            className="border-miun-border/50 text-white hover:bg-miun-card/50 backdrop-blur-sm transition-all duration-200"
            size="lg"
          >
            Para Negócios
          </Button>
        </div>
      </div>
    </div>
  );
}
