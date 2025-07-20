import { Link, useLocation } from 'wouter';
import { Home, Search, Heart, User, Sparkles } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

export function BottomNavigation() {
  const [location] = useLocation();
  const isMobile = useIsMobile();

  if (!isMobile) return null; // Only show on mobile

  const navItems = [
    { href: '/app', icon: Home, label: 'Início' },
    { href: '/app/search', icon: Search, label: 'Buscar' },
    { href: '/app/favorites', icon: Heart, label: 'Favoritos' },
    { href: '/app/profile', icon: User, label: 'Perfil' },
  ];

  const isExplorarActive = location === '/app/explorar';

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-miun-dark border-t border-miun-border z-50">
      <div className="flex justify-around items-center py-2 relative">
        {/* First two nav items */}
        {navItems.slice(0, 2).map(({ href, icon: Icon, label }) => {
          const isActive = location === href;
          return (
            <Link key={href} href={href}>
              <button className="flex flex-col items-center py-2 px-4">
                <Icon
                  className={`text-lg mb-1 w-5 h-5 ${
                    isActive ? 'text-orange-500' : 'text-miun-text-secondary'
                  }`}
                />
                <span
                  className={`text-xs ${
                    isActive ? 'text-orange-500' : 'text-miun-text-secondary'
                  }`}
                >
                  {label}
                </span>
              </button>
            </Link>
          );
        })}

        {/* Central Explorar Button */}
        <Link href="/app/explorar">
          <button className="flex flex-col items-center py-2 px-4 group relative">
            <div className="relative">
              <Sparkles className="w-6 h-6 mb-1 sparkle-nav-icon group-hover:scale-125 transition-all duration-500 ease-out" />
            </div>
            <div className="w-1 h-1 rounded-full bg-transparent group-hover:bg-orange-500/50 transition-all duration-300"></div>
          </button>
        </Link>

        {/* Last two nav items */}
        {navItems.slice(2).map(({ href, icon: Icon, label }) => {
          const isActive = location === href;
          return (
            <Link key={href} href={href}>
              <button className="flex flex-col items-center py-2 px-4">
                <Icon
                  className={`text-lg mb-1 w-5 h-5 ${
                    isActive ? 'text-orange-500' : 'text-miun-text-secondary'
                  }`}
                />
                <span
                  className={`text-xs ${
                    isActive ? 'text-orange-500' : 'text-miun-text-secondary'
                  }`}
                >
                  {label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
