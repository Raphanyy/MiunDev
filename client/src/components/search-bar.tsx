import { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  location?: string;
  onLocationChange?: () => void;
  value?: string;
  onFocus?: () => void;
}

export function SearchBar({
  onSearch,
  placeholder = "Buscar por local ou categoria...",
  location = "São Paulo, SP",
  onLocationChange,
  value = '',
  onFocus,
}: SearchBarProps) {
  const [query, setQuery] = useState(value);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative mb-4">
        <div className="flex">
          <Input
            type="text"
            value={value || query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={onFocus}
            placeholder={placeholder}
            className="flex-1 px-6 py-4 bg-miun-card border border-miun-border rounded-l-2xl text-white placeholder-miun-text-secondary focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50"
          />
          <Button
            type="submit"
            className="px-8 py-4 gradient-bg text-white rounded-r-2xl hover:opacity-90 transition-opacity"
          >
            <Search className="w-5 h-5" />
          </Button>
        </div>
      </form>

      {/* Location */}
      <div className="flex items-center justify-center text-miun-text-secondary">
        <MapPin className="w-4 h-4 text-orange-500 mr-2" />
        <span>{location}</span>
        {onLocationChange && (
          <button
            onClick={onLocationChange}
            className="ml-2 text-orange-500 hover:underline text-sm"
          >
            Alterar localização
          </button>
        )}
      </div>
    </div>
  );
}
