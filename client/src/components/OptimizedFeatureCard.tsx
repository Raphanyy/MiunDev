import { memo } from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface OptimizedFeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  index: number;
}

function FeatureCard({ icon: Icon, title, description, index }: OptimizedFeatureCardProps) {
  return (
    <Card className="group h-full border-gray-800 bg-black/40 backdrop-blur-sm transition-all duration-300 hover:border-orange-500/30 hover:bg-black/60 hover:shadow-2xl hover:shadow-orange-500/10 hover:-translate-y-1">
      <CardHeader className="space-y-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-pink-600 transition-transform duration-300 group-hover:scale-110">
          <Icon className="h-6 w-6 text-white" />
        </div>
        <CardTitle className="text-xl font-semibold text-white group-hover:text-orange-400 transition-colors duration-300">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-300 leading-relaxed">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

export default memo(FeatureCard);