import { LucideIcon } from 'lucide-react';

interface CategoryCardProps {
  name: string;
  icon: LucideIcon;
  businessCount: number;
  isActive?: boolean;
  onClick?: () => void;
}

export function CategoryCard({
  name,
  icon: Icon,
  businessCount,
  isActive = false,
  onClick,
}: CategoryCardProps) {
  return (
    <div
      className={`category-card group ${isActive ? 'border-orange-500 bg-orange-500/10' : ''}`}
      onClick={onClick}
    >
      <div className="relative z-10">
        <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center transition-all duration-300 ${
          isActive 
            ? 'gradient-bg shadow-lg shadow-orange-500/30' 
            : 'bg-miun-border group-hover:gradient-bg group-hover:shadow-lg group-hover:shadow-orange-500/20'
        }`}>
          <Icon className="category-icon w-7 h-7" />
        </div>
        <h4 className="font-semibold text-white mb-1 text-sm group-hover:text-orange-500 transition-colors duration-300">{name}</h4>
        <p className="text-xs text-miun-text-secondary group-hover:text-orange-400 transition-colors duration-300">
          {businessCount.toLocaleString()} locais
        </p>
      </div>
    </div>
  );
}
