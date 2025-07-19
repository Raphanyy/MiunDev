import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import Landing from "./pages/landing";
import Auth from "./pages/auth";
import Register from "./pages/register";
import BusinessSignup from "./pages/business-signup";
import CompleteProfile from "./pages/complete-profile";
import Home from "./pages/home";
import Search from "./pages/search";
import Favorites from "./pages/favorites";
import Profile from "./pages/profile";
import BusinessDetails from "./pages/business-details";
import NotFound from "./pages/not-found";

function Router() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();

  console.log('Router render - isLoading:', isLoading, 'isAuthenticated:', isAuthenticated, 'user:', user);
  
  // Monitorar mudanças no estado do usuário e redirecionar se necessário
  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      console.log('Checking redirect - profileCompleted:', user.profileCompleted, 'location:', location);
      
      if (!user.profileCompleted && location !== '/complete-profile') {
        console.log('User needs to complete profile, redirecting...');
        setLocation('/complete-profile');
      } else if (user.profileCompleted && location === '/complete-profile') {
        console.log('Profile completed, redirecting to home...');
        setLocation('/');
      }
    }
  }, [user, isLoading, isAuthenticated, location, setLocation]);

  // Mostrar loading durante verificação de autenticação
  if (isLoading) {
    console.log('Showing loading state');
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <span className="text-3xl font-bold gradient-text">Miun</span>
          <p className="text-miun-text-secondary mt-4">Carregando...</p>
        </div>
      </div>
    );
  }

  // Se usuário autenticado mas perfil não completado, forçar página de completar perfil
  if (isAuthenticated && user && !user.profileCompleted) {
    console.log('User authenticated but profile not completed - showing complete profile');
    return (
      <Switch>
        <Route path="/complete-profile" component={CompleteProfile} />
        <Route path="*" component={CompleteProfile} />
      </Switch>
    );
  }

  return (
    <Switch>
      {/* Rotas públicas (não autenticado) */}
      {!isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/auth" component={Auth} />
          <Route path="/register" component={Register} />
          <Route path="/business" component={BusinessSignup} />
          <Route path="*" component={Landing} />
        </>
      ) : (
        <>
          {/* Rotas privadas (autenticado com perfil completo) */}
          <Route path="/" component={Home} />
          <Route path="/search" component={Search} />
          <Route path="/favorites" component={Favorites} />
          <Route path="/profile" component={Profile} />
          <Route path="/business/:id" component={BusinessDetails} />
          <Route path="/complete-profile" component={CompleteProfile} />
          <Route path="*" component={Home} />
        </>
      )}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
