import { Link, useLocation } from 'wouter';
import { Bell, User, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

export function Navbar() {
  const [location] = useLocation();
  const isMobile = useIsMobile();

  return (
    <header className="bg-miun-dark border-b border-miun-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/app">
            <div className="flex items-center cursor-pointer">
              <h1 className="text-2xl font-bold text-white miun-brand">Miun</h1>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link href="/app" className={`transition-colors ${
              location === '/app' ? 'text-white' : 'text-miun-text-secondary hover:text-orange-500'
            }`}>
              Início
            </Link>
            <Link href="/app/search" className={`transition-colors ${
              location === '/app/search' ? 'text-white' : 'text-miun-text-secondary hover:text-orange-500'
            }`}>
              Buscar
            </Link>
            <Link href="/app/favorites" className={`transition-colors ${
              location === '/app/favorites' ? 'text-white' : 'text-miun-text-secondary hover:text-orange-500'
            }`}>
              Favoritos
            </Link>
            <Link href="/app/profile" className={`transition-colors ${
              location === '/app/profile' ? 'text-white' : 'text-miun-text-secondary hover:text-orange-500'
            }`}>
              Perfil
            </Link>
          </nav>

          {/* Right Side Icons - Only show on desktop */}
          <div className="hidden md:flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-miun-text-secondary hover:text-orange-500"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full"></span>
            </Button>
            <Link href="/app/profile">
              <Button
                variant="ghost"
                size="icon"
                className="text-miun-text-secondary hover:text-orange-500"
              >
                <User className="h-5 w-5" />
              </Button>
            </Link>
          </div>

          {/* Mobile Right Side - Just notifications */}
          <div className="flex md:hidden items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-miun-text-secondary hover:text-orange-500"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full"></span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
