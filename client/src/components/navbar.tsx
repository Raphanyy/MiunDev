import { Link, useLocation } from 'wouter';
import { Bell, User, Search, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useQuery } from '@tanstack/react-query';
import { useIsMobile } from '@/hooks/use-mobile';
import { UserProfile } from '@shared/schema';

export function Navbar() {
  const [location] = useLocation();
  const isMobile = useIsMobile();

  // Buscar perfil do usuário para o avatar
  const { data: profile } = useQuery<UserProfile>({
    queryKey: ['/api/profile'],
  });

  return (
    <header className="bg-miun-dark border-b border-miun-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center cursor-pointer">
              <h1 className="text-2xl font-bold text-white miun-brand">Miun</h1>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link href="/" className={`transition-colors ${
              location === '/' ? 'text-white' : 'text-miun-text-secondary hover:text-orange-500'
            }`}>
              Início
            </Link>
            <Link href="/search" className={`transition-colors ${
              location === '/search' ? 'text-white' : 'text-miun-text-secondary hover:text-orange-500'
            }`}>
              Buscar
            </Link>
            <Link href="/favorites" className={`transition-colors ${
              location === '/favorites' ? 'text-white' : 'text-miun-text-secondary hover:text-orange-500'
            }`}>
              Favoritos
            </Link>
            <Link href="/profile" className={`transition-colors ${
              location === '/profile' ? 'text-white' : 'text-miun-text-secondary hover:text-orange-500'
            }`}>
              Perfil
            </Link>
          </nav>

          {/* Right Side Icons - Only show on desktop */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/favorites">
              <Button
                variant="ghost"
                size="icon"
                className="text-miun-text-secondary hover:text-orange-500"
              >
                <Heart className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/search">
              <Button
                variant="ghost"
                size="icon"
                className="text-miun-text-secondary hover:text-orange-500"
              >
                <Search className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/profile">
              <Avatar className="w-8 h-8 cursor-pointer border-2 border-transparent hover:border-orange-500 transition-colors">
                <AvatarFallback className="bg-miun-card text-sm">
                  {profile?.displayName?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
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
