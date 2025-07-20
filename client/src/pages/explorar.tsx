import { Sparkles } from "lucide-react";

export default function Explorar() {
  return (
    <div className="min-h-screen bg-miun-black text-white flex items-center justify-center px-4">
      <div className="text-center max-w-2xl mx-auto">
        {/* Animated Sparkle Icon */}
        <div className="relative mb-8 flex justify-center">
          <div className="sparkle-icon-container">
            <Sparkles className="w-20 h-20 sparkle-icon" />
          </div>
        </div>
        
        {/* Coming Soon Message */}
        <h1 className="text-4xl md:text-6xl font-bold mb-6 gradient-text">
          Explorar
        </h1>
        <p className="text-xl md:text-2xl text-miun-text-secondary leading-relaxed">
          Volte em breve para explorar mundialmente
        </p>
        
        {/* Decorative Elements */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-orange-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse"></div>
      </div>
    </div>
  );
}