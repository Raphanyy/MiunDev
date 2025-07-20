import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

interface LogoutButtonProps {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  showText?: boolean;
}

export default function LogoutButton({ 
  variant = 'ghost', 
  size = 'default', 
  showText = true 
}: LogoutButtonProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleLogout = () => {
    // Clear authentication data
    localStorage.removeItem('auth_token');
    localStorage.removeItem('currentUser');
    
    toast({
      title: 'Logout realizado',
      description: 'Você foi desconectado com sucesso.',
    });
    
    // Redirect to landing page
    setLocation('/');
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleLogout}
      className="text-miun-text-secondary hover:text-white"
    >
      <LogOut className="w-4 h-4" />
      {showText && <span className="ml-2">Sair</span>}
    </Button>
  );
}