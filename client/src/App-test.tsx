import { Switch, Route } from "wouter";

function TestLanding() {
  return <div>Landing Works!</div>;
}

function TestBusinessSignup() {
  return <div>Business Signup Works!</div>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={TestLanding} />
      <Route path="/business-signup" component={TestBusinessSignup} />
      <Route>
        <div>404 - Route not found</div>
      </Route>
    </Switch>
  );
}

export default function App() {
  return <Router />;
}