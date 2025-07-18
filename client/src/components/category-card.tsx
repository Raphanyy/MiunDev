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
      <div className={`w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center ${
        isActive ? 'gradient-bg' : 'bg-miun-border group-hover:gradient-bg'
      }`}>
        <Icon className="category-icon w-6 h-6" />
      </div>
      <h4 className="font-medium text-white mb-1 text-sm">{name}</h4>
      <p className="text-xs text-miun-text-secondary">
        {businessCount.toLocaleString()} locais
      </p>
    </div>
  );
}
