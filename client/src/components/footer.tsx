import { Heart, MapPin, Phone, Mail, Instagram, Twitter, Facebook } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gradient-to-b from-miun-bg to-black border-t border-miun-border/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">M</span>
                </div>
                <span className="text-2xl font-bold gradient-text">Miun</span>
              </div>
              <p className="text-miun-text-secondary mb-6 leading-relaxed">
                Conectamos você aos melhores negócios locais. Descubra experiências únicas na sua região com a plataforma mais completa de descoberta local.
              </p>
              <div className="flex items-center gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-miun-card/50 backdrop-blur-sm flex items-center justify-center text-miun-text-secondary hover:text-orange-500 hover:bg-orange-500/10 transition-all duration-200">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-miun-card/50 backdrop-blur-sm flex items-center justify-center text-miun-text-secondary hover:text-orange-500 hover:bg-orange-500/10 transition-all duration-200">
                  <Twitter className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-miun-card/50 backdrop-blur-sm flex items-center justify-center text-miun-text-secondary hover:text-orange-500 hover:bg-orange-500/10 transition-all duration-200">
                  <Facebook className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-white font-semibold mb-6 text-lg">Links Rápidos</h4>
              <ul className="space-y-4">
                <li>
                  <a href="/app" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200 flex items-center gap-2">
                    Início
                  </a>
                </li>
                <li>
                  <a href="/app/search" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200 flex items-center gap-2">
                    Buscar Negócios
                  </a>
                </li>
                <li>
                  <a href="/app/favorites" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200 flex items-center gap-2">
                    Meus Favoritos
                  </a>
                </li>
                <li>
                  <a href="/app/profile" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200 flex items-center gap-2">
                    Meu Perfil
                  </a>
                </li>
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h4 className="text-white font-semibold mb-6 text-lg">Categorias</h4>
              <ul className="space-y-4">
                <li>
                  <a href="/app/category/comida" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200">
                    Comida
                  </a>
                </li>
                <li>
                  <a href="/app/category/lazer" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200">
                    Lazer
                  </a>
                </li>
                <li>
                  <a href="/app/category/saude" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200">
                    Saúde
                  </a>
                </li>
                <li>
                  <a href="/app/category/servicos" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200">
                    Serviços
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h4 className="text-white font-semibold mb-6 text-lg">Contato</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-miun-text-secondary">
                  <MapPin className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span className="text-sm">São Paulo, SP</span>
                </div>
                <div className="flex items-center gap-3 text-miun-text-secondary">
                  <Phone className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span className="text-sm">(11) 9999-9999</span>
                </div>
                <div className="flex items-center gap-3 text-miun-text-secondary">
                  <Mail className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span className="text-sm">contato@miun.com</span>
                </div>
              </div>

              {/* Newsletter */}
              <div className="mt-8">
                <h5 className="text-white font-medium mb-3">Newsletter</h5>
                <div className="flex gap-2">
                  <input
                    type="email"
                    placeholder="Seu e-mail"
                    className="flex-1 px-3 py-2 bg-miun-card/50 backdrop-blur-sm border border-miun-border/20 rounded-lg text-white placeholder-miun-text-secondary focus:outline-none focus:border-orange-500/50 text-sm"
                  />
                  <button className="px-4 py-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-lg hover:from-orange-600 hover:to-pink-600 transition-all duration-200 text-sm font-medium">
                    Enviar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-miun-border/20">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-miun-text-secondary text-sm">
              <span>© 2025 Miun. Todos os direitos reservados.</span>
            </div>
            
            <div className="flex items-center gap-1 text-miun-text-secondary text-sm">
              <span>Feito com</span>
              <Heart className="w-4 h-4 text-red-500 fill-current" />
              <span>em São Paulo</span>
            </div>

            <div className="flex items-center gap-6 text-sm">
              <a href="/privacy" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200">
                Privacidade
              </a>
              <a href="/terms" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200">
                Termos
              </a>
              <a href="/support" className="text-miun-text-secondary hover:text-orange-500 transition-colors duration-200">
                Suporte
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}