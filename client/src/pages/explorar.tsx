import { Sparkles } from "lucide-react";

export default function Explorar() {
  return (
    <div className="min-h-screen bg-miun-black text-white flex items-center justify-center px-4">
      <div className="text-center max-w-2xl mx-auto">
        {/* Simple Sparkle Icon */}
        <div className="mb-12 flex justify-center">
          <Sparkles className="w-16 h-16 simple-sparkle-icon" />
        </div>
        
        {/* Simple Message */}
        <h1 className="text-3xl md:text-5xl font-bold text-white leading-relaxed">
          Em Breve Uma Nova Experiência
        </h1>
      </div>
    </div>
  );
}