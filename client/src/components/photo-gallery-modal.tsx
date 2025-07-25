import { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PhotoGalleryModalProps {
  photos: string[];
  businessName: string;
  isOpen: boolean;
  onClose: () => void;
  initialIndex?: number;
}

export function PhotoGalleryModal({ 
  photos, 
  businessName, 
  isOpen, 
  onClose, 
  initialIndex = 0 
}: PhotoGalleryModalProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  if (!isOpen) return null;

  const nextPhoto = () => {
    setCurrentIndex((prev) => (prev + 1) % photos.length);
  };

  const prevPhoto = () => {
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/90 backdrop-blur-sm">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClose}
          className="text-white hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </Button>
        
        <div className="text-white text-center">
          <span className="text-sm font-medium">
            {currentIndex + 1} / {photos.length}
          </span>
        </div>
        
        <div className="w-10" /> {/* Spacer for centering */}
      </div>

      {/* Main photo */}
      <div className="flex-1 relative flex items-center justify-center">
        <img
          src={photos[currentIndex]}
          alt={`${businessName} - ${currentIndex + 1}`}
          className="max-w-full max-h-full object-contain"
        />

        {/* Navigation arrows */}
        {photos.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={prevPhoto}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 bg-black/30 backdrop-blur-sm"
            >
              <ChevronLeft className="w-6 h-6" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={nextPhoto}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 bg-black/30 backdrop-blur-sm"
            >
              <ChevronRight className="w-6 h-6" />
            </Button>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      <div className="p-4 bg-black/90 backdrop-blur-sm">
        <div className="flex gap-2 justify-center overflow-x-auto">
          {photos.map((photo, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                index === currentIndex 
                  ? 'border-white' 
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={photo}
                alt={`${businessName} - ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}