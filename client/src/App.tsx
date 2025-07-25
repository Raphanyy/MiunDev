import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/landing";
import BusinessSignup from "./pages/business-signup";
import BusinessLogin from "./pages/business-login";
import BusinessRegister from "./pages/business-register";
import BusinessDashboard from "./pages/business-dashboard";
import Login from "./pages/login";
import Register from "./pages/register";
import Home from "./pages/home";
import Search from "./pages/search";
import Favorites from "./pages/favorites";
import Profile from "./pages/profile";
import ProfileAdvanced from "./pages/profile-advanced";
import BusinessDetails from "./pages/business-details";
import BusinessDetailsMobile from "./pages/business-details-mobile";
import Explorar from "./pages/explorar";
import NotFound from "./pages/not-found";

function Router() {
  return (
    <Switch>
      {/* Public routes - accessible without authentication */}
      <Route path="/" component={Landing} />
      <Route path="/business" component={BusinessSignup} />
      <Route path="/business-signup" component={BusinessSignup} />
      <Route path="/business-login" component={BusinessLogin} />
      <Route path="/business-register" component={BusinessRegister} />
      <Route path="/business/dashboard" component={BusinessDashboard} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Protected routes - require authentication */}
      <Route path="/app">
        <ProtectedRoute>
          <Home />
        </ProtectedRoute>
      </Route>
      <Route path="/app/search">
        <ProtectedRoute>
          <Search />
        </ProtectedRoute>
      </Route>
      <Route path="/app/favorites">
        <ProtectedRoute>
          <Favorites />
        </ProtectedRoute>
      </Route>
      <Route path="/app/profile">
        <ProtectedRoute>
          <ProfileAdvanced />
        </ProtectedRoute>
      </Route>
      <Route path="/app/explorar">
        <ProtectedRoute>
          <Explorar />
        </ProtectedRoute>
      </Route>
      <Route path="/app/business/:id">
        <ProtectedRoute>
          <BusinessDetails />
        </ProtectedRoute>
      </Route>
      <Route path="/app/business/:id/mobile">
        <ProtectedRoute>
          <BusinessDetailsMobile />
        </ProtectedRoute>
      </Route>
      
      {/* 404 page */}
      <Route path="*" component={NotFound} />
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
