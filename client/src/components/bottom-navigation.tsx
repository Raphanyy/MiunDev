import { Link, useLocation } from 'wouter';
import { Home, Search, Heart, User } from 'lucide-react';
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

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-miun-dark border-t border-miun-border z-50">
      <div className="flex justify-around items-center py-2">
        {navItems.map(({ href, icon: Icon, label }) => {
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
