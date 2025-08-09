import { useIsMobile } from '@/hooks/use-mobile';
import BusinessDetails from './business-details';
import BusinessDetailsMobile from './business-details-mobile';

/**
 * COMPONENTE RESPONSIVO PARA DETALHES DO NEGÓCIO
 * 
 * Automaticamente seleciona entre a versão desktop e mobile
 * baseado no tamanho da tela do dispositivo.
 * 
 * A versão mobile utiliza o design inspirado no Airbnb com:
 * - Galeria de fotos em carrossel/swipe horizontal
 * - Layout mobile-first otimizado
 * - Navegação fluida e intuitiva
 */
export default function BusinessDetailsResponsive() {
  const isMobile = useIsMobile();
  
  // Sempre prioriza a experiência mobile para dispositivos menores
  // que 768px, garantindo a melhor experiência visual inspirada no Airbnb
  if (isMobile) {
    return <BusinessDetailsMobile />;
  }
  
  return <BusinessDetails />;
}