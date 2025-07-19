import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Subcategory, Category } from '@shared/schema';

interface SubcategoryModalProps {
  category: Category;
  isOpen: boolean;
  onClose: () => void;
  onSubcategorySelect: (subcategory: Subcategory) => void;
}

export function SubcategoryModal({ category, isOpen, onClose, onSubcategorySelect }: SubcategoryModalProps) {
  const { data: subcategories = [], isLoading } = useQuery<Subcategory[]>({
    queryKey: ['/api/categories', category.id, 'subcategories'],
    enabled: isOpen && !!category.id,
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-miun-dark border border-miun-border rounded-3xl max-w-2xl w-full max-h-[80vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="relative p-6 border-b border-miun-border bg-gradient-to-r from-orange-500/10 to-pink-500/10 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">{category.name}</h2>
              <p className="text-miun-text-secondary text-sm">{category.description}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-miun-text-secondary hover:text-white hover:bg-white/10 rounded-full"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-white mb-4">
                Escolha uma subcategoria:
              </h3>
              
              {subcategories.map((subcategory) => (
                <button
                  key={subcategory.id}
                  onClick={() => {
                    onSubcategorySelect(subcategory);
                    onClose();
                  }}
                  className="w-full p-4 rounded-xl bg-miun-card border border-miun-border hover:border-orange-500/50 transition-all duration-200 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <h4 className="font-semibold text-white group-hover:text-orange-500 transition-colors">
                        {subcategory.name}
                      </h4>
                      <p className="text-miun-text-secondary text-sm mt-1">
                        {subcategory.includes}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-miun-text-secondary group-hover:text-orange-500 transition-colors" />
                  </div>
                </button>
              ))}

              {subcategories.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-miun-text-secondary">
                    Nenhuma subcategoria encontrada para {category.name}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}