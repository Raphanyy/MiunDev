import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/landing";
import BusinessSignup from "./pages/business-signup";
import Login from "./pages/login";
import Register from "./pages/register";
import Home from "./pages/home";
import Search from "./pages/search";
import Favorites from "./pages/favorites";
import Profile from "./pages/profile";
import ProfileAdvanced from "./pages/profile-advanced";
import BusinessDetails from "./pages/business-details";
import NotFound from "./pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/business" component={BusinessSignup} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/app" component={Home} />
      <Route path="/app/search" component={Search} />
      <Route path="/app/favorites" component={Favorites} />
      <Route path="/app/profile" component={ProfileAdvanced} />
      <Route path="/app/business/:id" component={BusinessDetails} />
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
